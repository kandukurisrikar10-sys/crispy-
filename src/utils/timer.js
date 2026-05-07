// Deterministic Timer Utility
export const Timer = {
    formatTime(totalSeconds) {
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (hours > 0) {
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    },

    start(testState, onTick, onComplete) {
        if (testState.timer.intervalId) {
            clearInterval(testState.timer.intervalId);
        }

        testState.timer.intervalId = setInterval(() => {
            testState.timer.remainingSeconds--;

            if (onTick) {
                onTick(testState.timer.remainingSeconds);
            }

            if (testState.timer.remainingSeconds <= 0) {
                Timer.stop(testState);
                if (onComplete) {
                    onComplete();
                }
            }
        }, 1000);
    },

    stop(testState) {
        if (testState.timer.intervalId) {
            clearInterval(testState.timer.intervalId);
            testState.timer.intervalId = null;
        }
    },

    getTimeClass(remainingSeconds, totalSeconds) {
        const percentRemaining = (remainingSeconds / totalSeconds) * 100;
        if (percentRemaining <= 10) return 'timer-critical';
        if (percentRemaining <= 25) return 'timer-warning';
        return 'timer-normal';
    },
};
