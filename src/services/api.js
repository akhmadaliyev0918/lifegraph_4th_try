// Mock API service using localStorage
const STORAGE_KEY_TASKS = 'ffv-tasks';
const STORAGE_KEY_ANALYTICS = 'ffv-analytics';

const getStoredData = (key, defaultValue = []) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
};

const setStoredData = (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
};

export const api = {
    getTasks: async (dateStr) => {
        const tasks = getStoredData(STORAGE_KEY_TASKS);
        return tasks.filter(t => t.date === dateStr);
    },

    getAnalytics: async () => {
        const tasks = getStoredData(STORAGE_KEY_TASKS);
        // Basic heatmap generation based on task dates
        const heatmap = tasks.reduce((acc, task) => {
            const date = task.date;
            let dayData = acc.find(d => d.date === date);
            if (!dayData) {
                dayData = { date, total_tasks: 0, completed_tasks: 0 };
                acc.push(dayData);
            }
            dayData.total_tasks += 1;
            if (task.completed) dayData.completed_tasks += 1;
            return acc;
        }, []);

        return { heatmap };
    },

    addTask: async (task) => {
        const tasks = getStoredData(STORAGE_KEY_TASKS);
        const newTask = {
            ...task,
            id: Date.now().toString(),
            completed: false
        };
        tasks.push(newTask);
        setStoredData(STORAGE_KEY_TASKS, tasks);
        return newTask;
    },

    logTask: async (id, data) => {
        const tasks = getStoredData(STORAGE_KEY_TASKS);
        const index = tasks.findIndex(t => t.id === id);
        if (index !== -1) {
            tasks[index] = { ...tasks[index], ...data };
            setStoredData(STORAGE_KEY_TASKS, tasks);
        }
        return tasks[index];
    },

    deleteTask: async (id) => {
        let tasks = getStoredData(STORAGE_KEY_TASKS);
        tasks = tasks.filter(t => t.id !== id);
        setStoredData(STORAGE_KEY_TASKS, tasks);
    },

    updateTask: async (id, data) => {
        const tasks = getStoredData(STORAGE_KEY_TASKS);
        const index = tasks.findIndex(t => t.id === id);
        if (index !== -1) {
            tasks[index] = { ...tasks[index], ...data };
            setStoredData(STORAGE_KEY_TASKS, tasks);
        }
        return tasks[index];
    }
};
