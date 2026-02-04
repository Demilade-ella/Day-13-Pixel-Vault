import React, { useState, useEffect, useRef } from 'react';
import { Sun, Cloud, CloudRain, CloudLightning, Snowflake, ChartLine, TrendingUp, TrendingDown, Timer, Bell, X, Search, ExternalLink, Folder, FileText } from 'lucide-react';
import '../styles/Terminal.css';

const INITIAL_FS = {
    "home": {
        "projects": {
            "terminal_v2.js": "Advanced React Terminal Logic",
            "notes.txt": "Day 12: Added File System and Tab Completion."
        },
        "about.me": "Full-stack developer in training. Engineered inside a Linux environment on ChromeOS. Focused on performance, persistence, and clean logic.",
        "secret.sh": "echo 'You found the hidden script!'"
    }
};

const Typewriter = ({ text, speed = 25 }) => {
    const [displayedText, setDisplayedText] = useState("");

    useEffect(() => {
        setDisplayedText("");

        let currentString = "";
        let i = 0;

        const timer = setInterval(() => {
            if (i < text.length) {
                currentString += text.charAt(i);
                setDisplayedText(currentString);
                i++;
            } else {
                clearInterval(timer);
            }
        }, speed);

        return () => {
            clearInterval(timer);
        };
    }, [text, speed]);

    return <span> {displayedText} </span>
};

const DEV_JOKES =[
    "Why do programmers perfer dark mode? Because light attracts bugs.",
    "Real programmers count from 0",
    "Hardware: The part of a computer that you can kick",
    "A user interface is like a joke. If you have to explain it, it's not thatt good.",
    "A programmer's wife tells him: 'Run to the store and pick up a loaf of bread. If they have eggs, get a dozen.' He comes home with 12 loaves of bread.",
    "Debugging is like being the detective in a crime movie where you are also the murderer.",
    "Java programmers wear glasses because they can't C#.",
    "Why was the JavaScript developer sad? Because they didn't know how to 'null' their feelings.",
    "There are two ways to write error-free programs; only the third one works.",
    "If at first you don't succeed; call it version 1.0.",
    "Why did the functions stop calling each other? Because they had too many arguments."
];

const TECH_QUOTES = [
  "“The best way to predict the future is to invent it.” - Alan Kay",
  "“Code is like humor. When you have to explain it, it's bad.” - Cory House",
  "“Simplicity is the soul of efficiency.” - Austin Freeman",
  "“Fix the cause, not the symptom.” - Steve Maguire",
  "“First, solve the problem. Then, write the code.” - John Johnson",
  "“Programs must be written for people to read, and only incidentally for machines to execute.” - Harold Abelson",
  "“Talk is cheap. Show me the code.” - Linus Torvalds",
  "“Software is a great combination between artistry and engineering.” - Bill Gates"
];

const getWeatherDetails = (code) => {
    if (code === 0) return {
        label: "Clear Skies",
        icon: <Sun size={16} className='weather-icon' />
    };
    if (code <= 3) return {
        label: "Partly Cloudy",
        icon: <Cloud size={16} className='weather-icon' />
    };
    if (code <= 67) return {
        label: "Rainy",
        icon: <CloudRain size={16} className='weather-icon' />
    };
    if (code <= 77) return {
        label: "Snowy",
        icon: <Snowflake size={16} className='weather-icon' />
    };
    return {
        label: "Stormy",
        icon: <CloudLightning size={16} className='weather-icon' />
    };
};

function Terminal({ onLaunchGallery }) {
    const [input, setInput] = useState("");
    const [path, setPath] = useState(["home"]);

    const [fs, setFs] = useState(() =>  {
        const saved = localStorage.getItem('term_vfs');
        return saved ? JSON.parse(saved) : INITIAL_FS;
    });

    useEffect(() => {
        localStorage.setItem('term_vfs', JSON.stringify(fs));
    }, [fs]);

    const [history, setHistory] = useState([
        {
            type: 'output',
            content: 'Demi-OS [Version 1.2.0] initialized.'
        },
        {
            type: 'output',
            content: 'File system mounted. Type "help" to begin.'
        }
    ]);

    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('term_theme') || "martix";
    });

    useEffect(() => {
        localStorage.setItem('term_theme', theme);
    }, [theme]);

    const [notification, setNotification] = useState(null);
    const [timeLeft, setTimeLeft] = useState(null);

    const [cmdHistory, setCmdHistory] = useState(() => {
        const saved = localStorage.getItem('term_cmd_history');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('term_cmd_history', JSON.stringify(cmdHistory));
    }, [cmdHistory]);

    const [historyIndex, setHistoryIndex] = useState(-1);

    const inputRef = useRef(null);
    const bottomRef = useRef(null);

    const getCurrentDir = () => {
        return path.reduce((obj, key) => obj[key], fs);
    };

    const formatPath = () => `visitor@demi:~/${path.join('/')}$`;

    const focusInput = () => inputRef.current.focus();

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history]);

    const [todos, setTodos] = useState(() => {
        const saved = localStorage.getItem('term_todos');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('term_todos', JSON.stringify(todos));
    }, [todos]);       
    
    const handleTabCompletion = (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const commands = ['help', 'clear', 'ls', 'cd', 'mkdir', 'cat', 'rm', 'whoami', 'crypto', 'weather', 'fetch', 'theme', 'timer', 'joke', 'quote', 'todo', 'google', 'history', 'clear-history'];
            const currentDirEntries = Object.keys(getCurrentDir());
            const suggestions = [...commands, ...currentDirEntries].filter(c => c.startsWith(input));

            if (suggestions.length === 1) {
                setInput(suggestions[0]);
            }
        }
    };

    const handleCommand = async (e) => {
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            const commandHistory = history.filter(h => h.type === 'command');
            if (commandHistory.length > 0) {
                const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
                setHistoryIndex(newIndex);
                setInput(commandHistory[commandHistory.length - 1 - newIndex].content);
            }
            return;
        }
        if (e.key === 'Enter') {
            const fullCommand = input.trim();
            if(!fullCommand) return;

            setCmdHistory(prev => [...prev, fullCommand]);
            setHistoryIndex(-1);
            setHistory(prev => [...prev, {
                type: 'command',
                content: fullCommand,
                path: formatPath()
            }])
            setInput("");

            const [cmd, ...args] = fullCommand.split(' ');
            const argument = args.join(' ').trim();

            const newHistory = [...history, {
                type: 'command',
                content: fullCommand
            }];
            setHistory(newHistory);

            setInput("");

            let response = "";

            switch (cmd.toLowerCase()) {
                case 'ls':
                    const entries = Object.keys(getCurrentDir());
                    setHistory(prev => [...prev,  {
                        type: 'output',
                        content: (
                            <div className='ls-grid'>
                                {entries.map(entry => (
                                    <span key={entry} className={typeof getCurrentDir()[entry] === 'object' ? 'dir' : 'file'}>
                                        {typeof getCurrentDir()[entry] === 'object' ? <Folder size={14} /> : <FileText size={14} />} {entry}
                                    </span>
                                ))}
                            </div>
                        )
                    }]);
                    return;
                case 'cd':
                    if (!argument || argument === '..') {
                        if (path.length > 1) setPath(path.slice(0, -1));
                        break;
                    }
                    if (getCurrentDir()[argument] && typeof getCurrentDir()[argument] === 'object') {
                        setPath([...path, argument]);
                    } else {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: `cd: no such directory: ${argument}`,
                            isError: true
                        }]);
                    }
                    return;
                case 'mkdir':
                    if (!argument) {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "mkdir: missing operand",
                            isError: true
                        }]);
                    } else {
                        const newFs = { ...fs };

                        let current = newFs;
                        path.forEach(p => current = current[p]);
                        current[argument] = {};
                        setFs(newFs);
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: `Directory '${argument}' created.`,
                            isSuccess: true
                        }]);
                    }
                    return;
                case 'cat':
                    if (!argument) {
                        setHistory(prev => [...prev, { 
                            type: 'output', 
                            content: "Usage: cat [filename]", 
                            isError: true 
                        }]);
                        } else {
                            const dir = getCurrentDir();
                            const fileContent = dir[argument];

                            if (fileContent && typeof fileContent === 'string') {
                                setHistory(prev => [...prev, { 
                                    type: 'output', 
                                    content: fileContent, 
                                    isSuccess: true 
                                }]);
                            } else if (fileContent && typeof fileContent === 'object') {
                                setHistory(prev => [...prev, { 
                                    type: 'output', 
                                    content: `cat: ${argument}: Is a directory`, 
                                    isError: true 
                                }]);
                            } else {
                                setHistory(prev => [...prev, { 
                                    type: 'output', 
                                    content: `cat: ${argument}: No such file`, 
                                    isError: true 
                                }]);
                            }
                    }
                    return;
                case 'rm':
                    if (!argument) {
                        setHistory(prev => [...prev, { 
                            type: 'output', 
                            content: "rm: missing operand (usage: rm [name])", 
                            isError: true 
                        }]);
                    } else {
                        const newFs = { ...fs };
                        let current = newFs;

                        path.forEach(p => current = current[p]);

                        if (current[argument]) {
                            if (argument === '.' || argument === '..') {
                                setHistory(prev => [...prev, { 
                                    type: 'output', 
                                    content: "rm: smashing the stack is not allowed.", 
                                    isError: true 
                                }]);
                            } else {
                                delete current[argument];
                                setFs(newFs);
                                setHistory(prev => [...prev, { 
                                    type: 'output', 
                                    content: `Removed: ${argument}`, 
                                    isSuccess: true 
                                }]);
                            }
                        } else {
                            setHistory(prev => [...prev, { 
                                type: 'output', 
                                content: `rm: cannot remove '${argument}': No such file or directory`, 
                                isError: true 
                            }]);
                        }
                    }
                    return;
                case 'run':
                    if (argument === 'gallery') {
                        onLaunchGallery();
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "Exiting terminal and lauching Gallery...",
                            isSuccess: true
                        }]);
                    } else {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: 'Usage: run [app_name]',
                            isError: true
                        }])
                    }
                    return;
                case 'history':
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: cmdHistory.map((c, i) => `${i + 1} ${c}`).join('/n'),
                        isList: true
                    }]);
                    return;
                case 'help':
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: "Available: fetch, crypto [symbol], joke, todo, whoami, weather, theme, quote, timer [min], google, clear, ls, cd, cat, rm, mkdir, history, clear-history",
                        isSuccess: true
                    }]);
                    return;
                case 'clear-history':
                    setCmdHistory([]);
                    localStorage.removeItem('term_cmd_history');
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: "Command history wiped. Your tracks are covered.",
                        isSuccess: true
                    }]);
                    return;
                case 'clear':
                    setHistory([]);
                    setInput("");
                    return;
                case 'fetch':
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: `\nOS: ChromeOS / Linux\nHOST: Chromebook\nSHELL: React-Term-v1\nKERNEL: 2026-v11\nDAY: 11/100\nSTATUS: Active`,
                        isSuccess: true
                    }]);
                    return;
                case 'crypto':
                    if (!argument) {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "Usage: crypto [symbol] (e.g., crypto btc)",
                            isSuccess: true
                        }]);
                        return;
                    }
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: "Connecting to exchange..."
                    }]);
                    try {
                        const symbol = argument.trim().toLowerCase();

                        const coinMap = { 
                            'btc': 'bitcoin',
                            'eth': 'ethereum',
                            'sol': 'solana',
                            'doge': 'dogecoin',
                            'ada': 'cardano'
                        };
                        const coinId = coinMap[symbol] || symbol;

                        const res = await fetch(
                            `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true`
                        );

                        if (!res.ok) {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: "API Limit reached or invalid coin",
                                isError: true
                            }]);
                            return;
                        };

                        const data = await res.json()
                            
                        if (data && data[coinId]) {
                            const price = data[coinId].usd.toLocaleString();
                            const change = data[coinId].usd_24h_change.toFixed(2);
                            const isUp = data[coinId].usd_24h_change >= 0;

                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: (
                                    <div className='flex-row items-center gap-2'>
                                        <ChartLine size={18} className='crypto-icon' />
                                        <span style={{ fontWeight: 'bold' }}> {coinId.toUpperCase()}: </span>
                                        <span className='output-success'> ${price} </span>
                                        {isUp ? <TrendingUp size={16} color='#00ff41' /> : <TrendingDown size={16} color='#ff4141' />}
                                        <span style={{ color: isUp ? "#00ff41" : "#ff4141" }}>
                                            {isUp ? '+' : ''}{change}%
                                        </span>
                                    </div>
                                )
                            }]);
                        } else {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: `Error: Coin "${symbol}" not found on CoinGecko.`,
                                isError: true
                            }]);
                            return;
                        }
                    } catch (err) {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: "API Error: Network issue or rate limit.",
                                isError: true
                            }]);
                        }
                        return;
                case 'joke':
                    setHistory([...newHistory, {
                        type: 'output',
                        content: 'Searching the archives for humor...'
                    }]);
                    await new Promise(resolve => setTimeout(resolve, 600));
                    const joke = DEV_JOKES[Math.floor(Math.random() * DEV_JOKES.length)];
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: joke,
                        isJoke: true
                    }]);
                    return;
                case 'todo':
                    const [action, ...taskParts] = argument.split(" ");
                    const taskText = taskParts.join(" ");

                    if (action === 'add' && taskText) {
                        setTodos([...todos, taskText]);
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: `[OK] Added: "${taskText}"`,
                            isSuccess: true
                        }]);
                        return;
                    } else if (action === 'ls' || !action) {
                        if (todos.length === 0) {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: "Your todo list is empty. Use 'todo add [task]'"
                            }]);
                        } else {
                            const listContent = "CURRENT TASKS:\n" + todos.map((t, i) => `${i + 1}. ${t}`).join("\n");
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: listContent,
                                isList: true
                            }]);
                            return;
                        }
                    }
                    else if (action === 'rm') {
                        const index = parseInt(taskText) - 1;
                        if (!isNaN(index) && todos[index]) {
                            const removed = todos[index];
                            const newTodos = todos.filter((_, i) => i !== index);
                            setTodos(newTodos);
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: `[DELETED] "${removed}"`,
                                isSuccess: true
                            }]);
                            return;
                        } else {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: "Usage: todo rm [number]"
                            }]);
                        }
                    }
                    else {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "Usage:\n todo add [task]\n todo ls\n todo rm [number]"
                        }]);
                    }
                    return;
                case 'whoami':
                    setHistory([...newHistory, {
                        type: 'output',
                        content: 'Accessing profile...'
                    }]);
                    setTimeout(() => {
                        const profile = `
> ROLE: Front-end Develper| Learning Back-end Development
> TECH: React, Node.js, Linux, ChromeOS
> STATUS: Day 11 of 100DaysOfCode
> MISSION: Building 100 projects in 100 days.

[GitHub] github.com/Demilade-ella
[X] x.com/OluwaDemiDev
                        `;
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: profile,
                            isSuccess: true
                        }]);
                    }, 500)
                    return;
                case 'weather':
                    if (!argument) {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "Usage: weather [city] (e.g., weather London)"
                        }]);
                        return;
                    } 
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: "Synchronizing with local weather station..."
                    }]);
                    try {
                        const geoRes = await fetch(
                            `https://geocoding-api.open-meteo.com/v1/search?name=${argument}&count=1`
                        );
                        const geoData = await geoRes.json();

                        if (!geoData.results || geoData.results.length === 0) {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: `Error: Could not find city "${argument}"`,
                                isError: true
                            }]);
                        } else {
                            const { latitude, longitude, name, country } = geoData.results[0];

                            const weatherRes = await fetch(
                                `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
                            );
                            const weatherData = await weatherRes.json();
                            const { temperature, windspeed, weathercode } = weatherData.current_weather;

                            const details = getWeatherDetails(weathercode);

                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: (
                                    <div className='weather-display'>
                                        <div> LOCATION: {name}, {country} </div>
                                        <div className='temp-number'> TEMP: {temperature} <span className='temp-unit'> &deg;C </span> </div>
                                        <div> WIND: {windspeed} </div>
                                        <div className='status-line'>
                                            STATUS: {details.label} {details.icon}
                                        </div>
                                    </div>
                                )
                            }]);
                        }
                    } catch (err) {
                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: "Error: Unable to reach weather service.",
                                isError: true
                            }]);
                        }
                    return;
                case 'theme':
                    const selectedTheme = argument.toLowerCase();
                    const validThemes = ['matrix', 'cyber', 'dracula'];

                    if (validThemes.includes(selectedTheme)) {
                        setTheme(selectedTheme);
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: `[SYSTEM] Theme updated to: ${selectedTheme.toUpperCase()}`
                        }]);
                    } else {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: `Usage: theme [matrix | cyber | dracula]\nCurrent theme: ${theme}`,
                            isSuccess: true
                        }]);
                    }
                    return;
                case 'quote':
                    setHistory([...newHistory, {
                        type: 'output',
                        content: "Connecting to the archives..."
                    }]);
                    await new Promise(res => setTimeout(res, 800));
                    const randomQuote = TECH_QUOTES[Math.floor(Math.random() * TECH_QUOTES.length)];
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: randomQuote,
                        isQuote: true
                    }])
                    return;
                case 'timer':
                    const minutes = parseFloat(argument);

                    if (isNaN(minutes) || minutes <= 0) {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "Usage: timer [minutes] (e.g., timer 25)"
                        }]);
                    } else {
                        const totalSeconds = minutes * 60;
                        setTimeLeft(totalSeconds);
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: (
                                <div className='flex-row'>
                                    <Timer size={16} className='timer-icon' />
                                    <span> Timer started for {minutes}m. </span>
                                </div>
                            ),
                            isSuccess: true
                        }]);

                        const interval = setInterval(() => {
                            setTimeLeft((prev) => {
                                if (prev <= 1) {
                                    clearInterval(interval);
                                    return null;
                                }
                                return prev - 1;
                            });
                        }, 1000);

                        setTimeout(() => {
                            setNotification({
                                title: "TIME IS UP!",
                                message: `Your ${minutes} minute session has ended.`,
                                time: new Date().toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit'
                                })
                            });

                            setHistory(prev => [...prev, {
                                type: 'output',
                                content: `[ALARM] Timer finished at ${new Date().toLocaleTimeString()}`,
                                isSuccess: true
                            }]);
                        }, minutes * 60 * 1000);
                    }
                    return;
                case 'google':
                    if (!argument) {
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: "Usage: google [query] (e.g., google how to center a div)"
                        }]);
                    } else {
                        const query = encodeURIComponent(argument);
                        setHistory(prev => [...prev, {
                            type: 'output',
                            content: (
                                <div className='flex-row items-center gap-2'>
                                    <Search size={16} className='google-icon' />
                                    <span> Searching Google for "{argument}" </span>
                                    <ExternalLink size={14} className='dim-text' />
                                </div>
                            ),
                            isSuccess: true
                        }]);
                        window.open(`https://www.google.com/search?q=${query}`, '_blank');
                    }
                    return;
                default:
                    setHistory(prev => [...prev, {
                        type: 'output',
                        content: `Command not found: ${cmd}. Type 'help' for available commands.`,
                        isError: true
                    }]);
                    break;
            }

            if (response) {
                setHistory(prev => [...prev, {
                    type: 'output',
                    content: response
                }]);
            }
        }
    }
    return (
        <div className='terminal-window' data-theme={theme} onClick={focusInput}>
            <div className='terminal-content'>
                {history.map((entry, i) => {
                    const textClasses = [
                        'text',
                        entry.isSuccess ? 'output-success' : '',
                        entry.isJoke ? 'joke-text' : '',
                        entry.isList ? 'output-list' : '',
                        entry.isWeather ? 'weather-output' : '',
                        entry.isQuote ? 'quote-text' : '',
                        entry.isError ? 'output-error' : ''
                    ].join(' ').trim();
                    return (
                        <div key={i} className={`line ${entry.type}`}>
                        {entry.type === 'command' && <span className='prompt'> {entry.path} </span>}
                        <span className={textClasses}>
                            {typeof entry.content === 'string' && entry.type === 'output' ? (
                                <Typewriter text={entry.content} />
                            ) : (
                                entry.content
                            )}
                        </span>
                    </div>
                    );
                })};

                <div className='input-line'>
                    <span className='prompt'> {formatPath()} </span>
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => { handleCommand(e); handleTabCompletion(e); }}
                        autoFocus
                    />
                </div>
                <div ref={bottomRef} />
            </div>

            {timeLeft !== null && (
                <div className='status-bar'>
                    <Timer size={14} />
                    <span> SYSTEM TIMER: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')} remaining</span>
                </div>
            )}

            <div className='crt-overlay' />

            {notification && (
                <div className='terminal-popup'>
                    <div className='popup-header'>
                        <Bell size={18} />
                        <span> SYSTEM NOTIFICATION </span>
                        <X size={18} className='close-btn' onClick={() => setNotification(null)} />
                    </div>
                    <div className='popup-body'>
                        <h3> {notification.title} </h3>
                        <p> {notification.message} </p>
                        <small> {notification.time} </small>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Terminal;
