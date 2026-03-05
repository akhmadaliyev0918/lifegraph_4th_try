import React from 'react';
import './dashboard.css';
import addUrl from '../source/icons/add.svg';
import 'mdui/components/checkbox.js';
import { useState, useEffect } from 'react';
import { format, subDays, addDays, startOfYear, endOfYear, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import { api } from '../services/api';
import { CheckCircle2, Circle, Edit2, Trash2, Plus, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
const Dashboard = () => {
    const [date, setDate] = useState(new Date());
    const [tasks, setTasks] = useState([
        { id: 1, name: "Study Math", completed: false, duration: 30, time: "12:30" },
        { id: 2, name: "Study Physics", completed: false, duration: 30, time: "12:30" },
        { id: 3, name: "Study Chemistry", completed: false, duration: 30, time: "12:30" },
        { id: 4, name: "Study Chemistry", completed: false, duration: 30, time: "12:30" },
        { id: 5, name: "Study Chemistry", completed: false, duration: 30, time: "12:30" },
        { id: 6, name: "Study Chemistry", completed: false, duration: 30, time: "12:30" },
        { id: 7, name: "Study Chemistry", completed: false, duration: 30, time: "12:30" },
        { id: 8, name: "Study Chemistry", completed: false, duration: 30, time: "12:30" },
        { id: 9, name: "Study Chemistry", completed: false, duration: 30, time: "12:30" },
        { id: 10, name: "Study Chemistry", completed: false, duration: 30, time: "12:30" },
    ]);
    const [heatmapData, setHeatmapData] = useState([]);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskDuration, setNewTaskDuration] = useState('');
    const [editingTask, setEditingTask] = useState(null);

    const dateStr = format(date, 'yyyy-MM-dd');

    useEffect(() => {
        loadData();
    }, [dateStr]);

    async function loadData() {
        try {
            const [tasksData, analyticsData] = await Promise.all([
                api.getTasks(dateStr),
                api.getAnalytics()
            ]);
            setTasks(tasksData);
            setHeatmapData(analyticsData.heatmap);
        } catch (error) {
            console.error("Failed to load data", error);
        }
    }

    async function handleAddTask(e) {
        e.preventDefault();
        if (!newTaskTitle.trim()) return;

        const newTask = {
            title: newTaskTitle,
            planned_duration_minutes: newTaskDuration ? parseInt(newTaskDuration) : null,
            date: dateStr
        };

        // Optimistic update
        const tempId = `temp-${Date.now()}`;
        setTasks([...tasks, { ...newTask, id: tempId, completed: false }]);
        setNewTaskTitle('');
        setNewTaskDuration('');

        await api.addTask(newTask);
        loadData();
    }

    async function handleToggleTask(task) {
        const newCompleted = !task.completed;

        // Optimistic update
        setTasks(tasks.map(t => t.id === task.id ? { ...t, completed: newCompleted } : t));

        await api.logTask(task.id, {
            date: dateStr,
            completed: newCompleted,
            actual_duration_minutes: newCompleted ? task.planned_duration_minutes : 0,
            completion_percentage: newCompleted ? 100 : 0
        });
        loadData();
    }

    async function handleDeleteTask(id) {
        setTasks(tasks.filter(t => t.id !== id));
        await api.deleteTask(id);
        loadData();
    }

    async function handleEditTask(e) {
        e.preventDefault();
        if (!editingTask) return;

        setTasks(tasks.map(t => t.id === editingTask.id ? editingTask : t));
        await api.updateTask(editingTask.id, editingTask);
        setEditingTask(null);
        loadData();
    }

    // Heatmap generation
    const yearStart = startOfYear(new Date());
    const yearEnd = endOfYear(new Date());
    const daysInYear = eachDayOfInterval({ start: yearStart, end: yearEnd });

    const getHeatmapColor = (day) => {
        const dayStr = format(day, 'yyyy-MM-dd');
        const today = new Date();

        // Check if future
        if (day > today) return 'bg-stone-200'; // Light Neutral (Future)

        // Find data for this day
        const dayData = heatmapData.find(d => d.date.startsWith(dayStr));

        if (!dayData || dayData.total_tasks === 0) {
            return 'bg-stone-300'; // Neutral Grey (Inactive or 0 tasks)
        }

        const completionRate = (dayData.completed_tasks / dayData.total_tasks) * 100;

        if (completionRate === 0) return 'bg-red-500';
        if (completionRate < 50) return 'bg-orange-400';
        if (completionRate < 80) return 'bg-emerald-300';
        return 'bg-emerald-500';
    };
    const goal = "Learn React";
    const term = "2027-05-25";
    const current_date = new Date();
    const time_left_days = Math.floor((new Date(term) - current_date) / (1000 * 60 * 60 * 24));

    const yearMap = () => {
        const year = new Date().getFullYear();
        const yearMap = [];
        for (let i = year; i <= year + 10; i++) {
            yearMap.push(i);
        }
        return yearMap;
    };
    return (
        <div className="content-view">
            <div className="content-header">
                <div id="content-title">
                    {`Goal: ${goal}`}
                    <br />
                    <p id="content-term">{`Term: ${term}`}</p>
                </div>
                <div id="time-left">
                    {time_left_days}
                </div>
            </div>

            <div className="content-tasks">
                <div className="content-tasks-left">
                    <div className="todo-header">
                        <p>Task</p>
                        <button><img src={addUrl} alt="" /></button>
                    </div>
                    <div className="todo-list">
                        {tasks.map((task) => (
                            <div className="todo-item">
                                <div className="todo-item-left">
                                    <mdui-checkbox></mdui-checkbox>
                                    <p>{task.name}</p>
                                </div>
                                <div className="todo-item-right">
                                    <p>{task.duration}</p>
                                    <p>{task.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="content-tasks-right">
                    {/* 356 day map current year not numbers small boxes and this box color change with task complation persent red yellow and green */}
                    <div className="yearMap">
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
