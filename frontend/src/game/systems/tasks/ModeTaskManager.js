import { GAME_MODES } from '@/constants/gameConstants';

export const MODE_TASK_DEFINITIONS = {
  [GAME_MODES.INFINITY]: [
    {
      id: 'inf-size-35',
      title: 'Reach Snake Length 35',
      metric: 'size',
      target: 35,
      rewardCoins: 50,
    },
    {
      id: 'inf-food-30',
      title: 'Collect 30 Foods',
      metric: 'foodCollected',
      target: 30,
      rewardCoins: 75,
    },
    {
      id: 'inf-score-2500',
      title: 'Reach Score 2500',
      metric: 'score',
      target: 2500,
      rewardCoins: 120,
    },
  ],
  [GAME_MODES.BATTLE_ROYALE]: [
    {
      id: 'br-top-8',
      title: 'Survive to Top 8',
      metric: 'survivedToTop',
      target: 8,
      rewardCoins: 40,
    },
    {
      id: 'br-elim-2',
      title: 'Eliminate 2 Opponents',
      metric: 'eliminations',
      target: 2,
      rewardCoins: 80,
    },
    {
      id: 'br-win-1',
      title: 'Be Last Snake Standing',
      metric: 'survivedToTop',
      target: 1,
      rewardCoins: 150,
    },
  ],
  [GAME_MODES.ARENA]: [
    {
      id: 'arena-elim-3',
      title: 'Eliminate 3 Snakes',
      metric: 'eliminations',
      target: 3,
      rewardCoins: 90,
    },
    {
      id: 'arena-score-2200',
      title: 'Eat 2200 Yummies',
      metric: 'score',
      target: 2200,
      rewardCoins: 100,
    },
    {
      id: 'arena-rank-1',
      title: 'Reach Rank #1',
      metric: 'rank',
      target: 1,
      rewardCoins: 120,
    },
  ],
};

/**
 * Tracks mode-specific sequential tasks and awards coins when each task completes.
 */
export class ModeTaskManager {
  constructor(mode) {
    this.mode = mode || GAME_MODES.ARENA;
    this.tasks = MODE_TASK_DEFINITIONS[this.mode] || MODE_TASK_DEFINITIONS[GAME_MODES.ARENA];
    this.completedIds = new Set();
    this.initialAliveCount = null;
  }

  evaluate(stats) {
    if (this.initialAliveCount === null && stats.activePlayers > 0) {
      this.initialAliveCount = stats.activePlayers;
    }

    const newlyCompleted = [];

    for (let i = 0; i < this.tasks.length; i += 1) {
      const task = this.tasks[i];
      if (this.completedIds.has(task.id)) continue;

      const { done } = this._measureTask(task, stats);
      if (done) {
        this.completedIds.add(task.id);
        newlyCompleted.push(task);
      }
    }

    const activeTask =
      this.tasks.find((t) => !this.completedIds.has(t.id)) ||
      this.tasks[this.tasks.length - 1];
    const allCompleted = this.completedIds.size >= this.tasks.length;
    const progress = this._measureTask(activeTask, stats);

    return {
      newlyCompleted,
      hudTask: {
        title: allCompleted ? 'All Mode Tasks Complete!' : activeTask.title,
        current: allCompleted ? activeTask.target : progress.current,
        target: activeTask.target,
        pct: allCompleted ? 100 : progress.pct,
        rewardCoins: activeTask.rewardCoins,
        completedCount: this.completedIds.size,
        totalCount: this.tasks.length,
        allCompleted,
      },
    };
  }

  _measureTask(task, stats) {
    if (task.metric === 'survivedToTop') {
      const alive = Math.max(1, stats.activePlayers || 16);
      const startAlive = Math.max(alive, this.initialAliveCount || 16);
      const done = alive <= task.target;
      const totalToElim = Math.max(1, startAlive - task.target);
      const eliminatedSoFar = Math.max(0, startAlive - alive);
      const pct = done ? 100 : Math.min(99, Math.round((eliminatedSoFar / totalToElim) * 100));
      return { current: alive, pct, done };
    }

    if (task.metric === 'rank') {
      const rank = Math.max(1, stats.rank || 1);
      const done = rank <= task.target;
      const pct = done ? 100 : Math.max(10, Math.round((1 / rank) * 100));
      return { current: rank, pct, done };
    }

    const current = Math.max(0, stats[task.metric] || 0);
    const done = current >= task.target;
    const pct = Math.min(100, Math.round((current / Math.max(1, task.target)) * 100));
    return { current, pct, done };
  }
}
