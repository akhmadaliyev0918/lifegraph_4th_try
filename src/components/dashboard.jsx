import React from 'react';
import './dashboard.css';
import addUrl from '../source/icons/add.svg';
import 'mdui/components/checkbox.js';
import { useState, useEffect } from 'react';
import TaskModal from './TaskModal';
import { format, subDays, addDays, startOfYear, endOfYear, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
// import { api } from '../services/api';
import { CheckCircle2, Circle, Edit2, Trash2, Plus, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
const Dashboard = () => {
    const [date, setDate] = useState(new Date());
    const [tasks, setTasks] = useState([]);
    const [heatmapData, setHeatmapData] = useState([]);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskDuration, setNewTaskDuration] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const dateStr = format(date, 'yyyy-MM-dd');

    useEffect(() => {
        loadData();
    }, [dateStr]);

    function getStoredData(key, defaultValue = []) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    }

    function setStoredData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function loadData() {
        // Load tasks for the selected date
        const allTasks = getStoredData('ffv-tasks');
        setTasks(allTasks.filter(t => t.date === dateStr));
        // Heatmap data
        const heatmap = allTasks.reduce((acc, task) => {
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
        setHeatmapData(heatmap);
    }

    function handleAddTask(e) {
        e.preventDefault();
        if (!newTaskTitle.trim()) return;
        const newTask = {
            title: newTaskTitle,
            planned_duration_minutes: newTaskDuration ? parseInt(newTaskDuration) : null,
            date: dateStr,
            id: Date.now().toString(),
            completed: false
        };
        const allTasks = getStoredData('ffv-tasks');
        allTasks.push(newTask);
        setStoredData('ffv-tasks', allTasks);
        setNewTaskTitle('');
        setNewTaskDuration('');
        setModalOpen(false);
        loadData();
    }

    function handleToggleTask(task) {
        const newCompleted = !task.completed;
        const allTasks = getStoredData('ffv-tasks');
        const idx = allTasks.findIndex(t => t.id === task.id);
        if (idx !== -1) {
            allTasks[idx] = {
                ...allTasks[idx],
                completed: newCompleted,
                actual_duration_minutes: newCompleted ? allTasks[idx].planned_duration_minutes : 0,
                completion_percentage: newCompleted ? 100 : 0
            };
            setStoredData('ffv-tasks', allTasks);
        }
        loadData();
    }

    // Update task
    function handleUpdateTask(id, updatedFields) {
        const allTasks = getStoredData('ffv-tasks');
        const idx = allTasks.findIndex(t => t.id === id);
        if (idx !== -1) {
            allTasks[idx] = {
                ...allTasks[idx],
                ...updatedFields
            };
            setStoredData('ffv-tasks', allTasks);
            setEditingTask(null);
            loadData();
        }
    }

    // Delete task
    function handleDeleteTask(id) {
        const allTasks = getStoredData('ffv-tasks');
        const newTasks = allTasks.filter(t => t.id !== id);
        setStoredData('ffv-tasks', newTasks);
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
                        <button onClick={() => { setModalOpen(true); setNewTaskTitle(''); setNewTaskDuration(''); }}><img src={addUrl} alt="Add" /></button>
                    </div>
                    <div className="todo-list">
                        {tasks.map((task) => (
                            <div className={`todo-item${task.completed ? ' completed' : ''}`} key={task.id}>
                                <div className="todo-item-left">
                                    <input type="checkbox" checked={task.completed} onChange={() => handleToggleTask(task)} />
                                    <span className="task-title">{task.title || task.name}</span>
                                </div>
                                <div className="todo-item-right">
                                    <span className="task-duration">
                                        <span>{task.planned_duration_minutes || task.duration}</span>
                                        <span style={{margin: '0 2px', fontWeight: 'bold'}}>|</span>
                                        <span>min</span>
                                    </span>
                                    <button onClick={() => {
                                        setEditingTask(task);
                                        setNewTaskTitle(task.title || task.name);
                                        setNewTaskDuration(task.planned_duration_minutes || task.duration || '');
                                    }}><Edit2 size={20} /></button>
                                    <button onClick={() => handleDeleteTask(task.id)}><Trash2 size={20} /></button>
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
            {/* Add Task Modal */}
            <TaskModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={handleAddTask}
                title={newTaskTitle}
                duration={newTaskDuration}
                setTitle={setNewTaskTitle}
                setDuration={setNewTaskDuration}
                isUpdate={false}
            />
            {/* Update Task Modal */}
            <TaskModal
                open={!!editingTask}
                onClose={() => setEditingTask(null)}
                onSubmit={e => {
                    e.preventDefault();
                    handleUpdateTask(editingTask.id, {
                        title: newTaskTitle,
                        planned_duration_minutes: newTaskDuration ? parseInt(newTaskDuration) : null
                    });
                }}
                title={newTaskTitle}
                duration={newTaskDuration}
                setTitle={setNewTaskTitle}
                setDuration={setNewTaskDuration}
                isUpdate={true}
            />
        </div>
    );
};

export default Dashboard;
