import { useState } from "react";
import {
    API_ENDPOINT,
    buildFinalData,
    createTestData,
    type Screen,
    type TestData,
} from "./testData";
import "./App.css";

function App() {
    const [screen, setScreen] = useState<Screen>("intro");
    const [testData, setTestData] = useState<TestData>(createTestData());
    const [jsonOutput, setJsonOutput] = useState("");
    const [studentName, setStudentName] = useState("tester");

    const [taskStartTimes, setTaskStartTimes] = useState<Record<string, number | null>>({
        task1: Date.now(),
        task2: null,
        task3: null,
        task4: null,
    });

    const [taskCompleted, setTaskCompleted] = useState<Record<string, boolean>>({
        task1: false,
        task2: false,
        task3: false,
        task4: false,
    });

    function goTo(nextScreen: Screen, taskName?: string) {
        if (taskName && !taskCompleted[taskName]) {
            const now = Date.now();
            const start = taskStartTimes[taskName] || now;
            const seconds = Math.round((now - start) / 1000);

            setTestData((prev) => ({
                ...prev,
                [`${taskName}_time`]: seconds,
            }));

            setTaskCompleted((prev) => ({ ...prev, [taskName]: true }));

            const nextTaskNumber = Number(taskName.replace("task", "")) + 1;
            const nextTask = `task${nextTaskNumber}`;
            setTaskStartTimes((prev) => ({
                ...prev,
                [nextTask]: prev[nextTask] ?? now,
            }));
        }

        setScreen(nextScreen);
    }

    function addWrongClick() {
        setTestData((prev) => ({ ...prev, errors: prev.errors + 1 }));
    }

    function resetTest() {
        setScreen("intro");
        setTestData(createTestData(studentName));
        setJsonOutput("");
        setTaskStartTimes({
            task1: Date.now(),
            task2: null,
            task3: null,
            task4: null,
        });
        setTaskCompleted({
            task1: false,
            task2: false,
            task3: false,
            task4: false,
        });
    }

    function showJson() {
        const finalData = buildFinalData(
            { ...testData, student: studentName },
            taskCompleted,
        );
        setJsonOutput(JSON.stringify(finalData, null, 2));
        setTestData(finalData);
    }

    async function copyJson() {
        const finalData = buildFinalData(
            { ...testData, student: studentName },
            taskCompleted,
        );
        const text = JSON.stringify(finalData, null, 2);
        setJsonOutput(text);
        try {
            await navigator.clipboard.writeText(text);
            alert("JSON copied.");
        } catch {
            alert("Copy failed. You can copy the JSON manually.");
        }
    }

    async function sendJson() {
        const finalData = buildFinalData(
            { ...testData, student: studentName },
            taskCompleted,
        );
        setJsonOutput(JSON.stringify(finalData, null, 2));
        setTestData(finalData);

        try {
            const response = await fetch(API_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(finalData),
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            alert("JSON sent successfully.");
        } catch {
            alert("Could not send JSON. Copy it manually or check the API endpoint.");
        }
    }

    return (
        <div className="app-shell">
            <div className="phone">
                {screen === "intro" && (
                    <div className="screen center-screen">
                        <div className="intro-logo">🐾</div>
                        <h1>Paw-Wise</h1>
                        <div className="intro-dog">🐕</div>
                        <button className="btn-green" onClick={() => goTo("signup", "task1")}>
                            Get Started
                        </button>
                    </div>
                )}

                {screen === "signup" && (
                    <div className="screen">
                        <button className="back-btn" onClick={() => goTo("intro")}>
                            ‹
                        </button>
                        <h2>Welcome to Paw-Wise</h2>
                        <div className="tab-row">
                            <button className="tab active">Sign Up</button>
                            <button className="tab" onClick={() => goTo("login")}>
                                Log In
                            </button>
                        </div>
                        <label>Full Name</label>
                        <input defaultValue="William" />
                        <label>Email Address</label>
                        <input defaultValue="william@example.com" />
                        <label>Password</label>
                        <input type="password" defaultValue="password" />
                        <button className="btn-green" onClick={() => goTo("dog-profile")}>
                            Create an Account
                        </button>
                        <p className="muted center">or Sign Up with</p>
                        <div className="social-row">
                            <button className="social-btn">G</button>
                            <button className="social-btn">🍎</button>
                        </div>
                    </div>
                )}

                {screen === "login" && (
                    <div className="screen">
                        <button className="back-btn" onClick={() => goTo("intro")}>
                            ‹
                        </button>
                        <h2>Login to your account</h2>
                        <label>Email Address</label>
                        <input defaultValue="william@example.com" />
                        <label>Password</label>
                        <input type="password" defaultValue="password" />
                        <button className="btn-green" onClick={() => goTo("dog-profile")}>
                            Continue
                        </button>
                    </div>
                )}

                {screen === "dog-profile" && (
                    <div className="screen">
                        <button className="back-btn" onClick={() => goTo("signup")}>
                            ‹
                        </button>
                        <h2>Create your Dog Profile</h2>
                        <ProfileField icon="🐶" label="Dog Name" value="Luna" />
                        <ProfileField icon="🐕" label="Dog Breed" value="Golden Retriever" />
                        <ProfileField icon="🎂" label="Age" value="3 years" />
                        <ProfileField icon="⚖️" label="Weight" value="22 kg" />
                        <ProfileField icon="📍" label="Location" value="Berlin" />
                        <button className="btn-green" onClick={() => goTo("home", "task2")}>
                            Continue
                        </button>
                    </div>
                )}

                {screen === "home" && (
                    <div className="screen">
                        <div className="home-top">
                            <div>
                                <p className="small">Good afternoon</p>
                                <h2>Hi, William 👋</h2>
                            </div>
                            <div className="avatar-box">🐶</div>
                        </div>
                        <button className="chat-banner" onClick={() => goTo("paw-ai")}>
                            Tap To Chat with Paw
                        </button>
                        <h3>Quick Access</h3>
                        <div className="grid">
                            <button className="tile" onClick={() => goTo("dog-park", "task3")}>
                                🌳<span>Nearby Park</span>
                            </button>
                            <button className="tile" onClick={() => goTo("vet")}>
                                🏥<span>Nearby Vet</span>
                            </button>
                            <button className="tile" onClick={() => goTo("reminders", "task4")}>
                                ⏰<span>Reminders</span>
                            </button>
                            <button className="tile" onClick={() => goTo("meet-up")}>
                                🐕<span>Social - Meet Up</span>
                            </button>
                        </div>
                    </div>
                )}

                {screen === "dog-park" && (
                    <div className="screen scroll-screen">
                        <button className="back-btn" onClick={() => goTo("home")}>
                            ‹
                        </button>
                        <h2>Dog Park Near You</h2>
                        <input className="search" placeholder="Search parks..." />
                        <div className="map-box">Map Preview</div>
                        <PlaceCard
                            title="Dogan Dog Park"
                            info="1.2 km · fenced, water"
                        />
                        <PlaceCard
                            title="Golden Age Dog Park"
                            info="2.0 km · lake, benches"
                        />
                    </div>
                )}

                {screen === "vet" && (
                    <div className="screen scroll-screen">
                        <button className="back-btn" onClick={() => goTo("home")}>
                            ‹
                        </button>
                        <h2>Vet Near You</h2>
                        <input className="search" placeholder="Search vets..." />
                        <div className="map-box">Map Preview</div>
                        <PlaceCard title="Fischer Vet Clinic" info="0.8 km · Open until 18:00" />
                        <PlaceCard title="Mark Vet Clinic" info="1.5 km · Emergency care" />
                    </div>
                )}

                {screen === "meet-up" && (
                    <div className="screen scroll-screen">
                        <button className="back-btn" onClick={() => goTo("home")}>
                            ‹
                        </button>
                        <h2>Meet up with Other</h2>
                        <div className="map-box">Map Preview</div>
                        <MeetCard dog="Max" owner="Anna" park="Dogan Dog Park" />
                        <MeetCard dog="Bella" owner="Tom" park="Golden Age Dog Park" />
                    </div>
                )}

                {screen === "paw-ai" && (
                    <div className="screen">
                        <button className="back-btn" onClick={() => goTo("home")}>
                            ‹
                        </button>
                        <h2>PAW AI</h2>
                        <p className="muted">Your Personal Assistant</p>
                        <div className="paw-ai-box">
                            <p>Paw is here to help you with everything related to your dog.</p>
                        </div>
                        <input placeholder="Say Hi to Paw" />
                        <p className="tiny">
                            For full AI chat, use your Paw-AI-frontend project.
                        </p>
                    </div>
                )}

                {screen === "reminders" && (
                    <div className="screen scroll-screen">
                        <button className="back-btn" onClick={() => goTo("home")}>
                            ‹
                        </button>
                        <h2>Reminders</h2>
                        <ReminderItem icon="🏥" title="CVC Vet Clinic session" time="Tomorrow · 10:00" />
                        <ReminderItem icon="🐕" title="Meet up with friends" time="Saturday · 15:00" />
                        <h3>Quick Actions</h3>
                        <div className="quick-row">
                            <button className="small-pill" onClick={() => goTo("dog-park")}>
                                Find Park
                            </button>
                            <button className="small-pill" onClick={() => goTo("vet")}>
                                Find Vet
                            </button>
                            <button className="small-pill" onClick={() => goTo("meet-up")}>
                                Meet Other
                            </button>
                        </div>
                        <button className="btn-green" onClick={() => goTo("test-complete")}>
                            Finish Test
                        </button>
                    </div>
                )}

                {screen === "test-complete" && (
                    <div className="screen center-screen">
                        <div className="check-icon">✓</div>
                        <h2>Test Complete</h2>
                        <label>Student</label>
                        <input
                            value={studentName}
                            onChange={(e) => setStudentName(e.target.value)}
                        />
                        <label>Session ID</label>
                        <input value={String(testData.sessionid)} readOnly />
                        <button className="btn-green" onClick={sendJson}>
                            Send Data
                        </button>
                        <button className="btn-orange" onClick={resetTest}>
                            Restart Test
                        </button>
                        <button className="btn-light" onClick={showJson}>
                            Show Test JSON
                        </button>
                        <button className="btn-light" onClick={copyJson}>
                            Copy JSON
                        </button>
                        {jsonOutput && <pre className="json-box">{jsonOutput}</pre>}
                    </div>
                )}
            </div>

            <aside className="test-panel">
                <h2>Testing Panel</h2>
                <p>
                    <strong>Session ID:</strong> {testData.sessionid}
                </p>
                <p>
                    <strong>Current screen:</strong> {screen}
                </p>
                <p>
                    <strong>Errors:</strong> {testData.errors}
                </p>
                <button onClick={addWrongClick}>+ Wrong click</button>
                <button onClick={resetTest}>Reset test</button>
                <h3>Task times</h3>
                <ul>
                    <li>Task 1: {testData.task1_time}s</li>
                    <li>Task 2: {testData.task2_time}s</li>
                    <li>Task 3: {testData.task3_time}s</li>
                    <li>Task 4: {testData.task4_time}s</li>
                </ul>
                <h3>Tester tasks</h3>
                <ol>
                    <li>Create or enter an account.</li>
                    <li>Create Luna&apos;s dog profile.</li>
                    <li>Find a nearby dog park.</li>
                    <li>Open reminders and save one reminder.</li>
                </ol>
            </aside>
        </div>
    );
}

type ProfileFieldProps = {
    icon: string;
    label: string;
    value: string;
};

function ProfileField({ icon, label, value }: ProfileFieldProps) {
    return (
        <div className="profile-field">
            <span className="field-icon">{icon}</span>
            <div>
                <p className="small">{label}</p>
                <input defaultValue={value} />
            </div>
        </div>
    );
}

type PlaceCardProps = {
    title: string;
    info: string;
};

function PlaceCard({ title, info }: PlaceCardProps) {
    return (
        <div className="place-card">
            <div className="place-image" />
            <div>
                <strong>{title}</strong>
                <p className="muted">{info}</p>
            </div>
        </div>
    );
}

type MeetCardProps = {
    dog: string;
    owner: string;
    park: string;
};

function MeetCard({ dog, owner, park }: MeetCardProps) {
    return (
        <div className="meet-card">
            <div>
                <strong>{dog}</strong>
                <p className="muted">
                    {owner} · {park}
                </p>
            </div>
            <button className="meet-btn">Meet</button>
        </div>
    );
}

type ReminderItemProps = {
    icon: string;
    title: string;
    time: string;
};

function ReminderItem({ icon, title, time }: ReminderItemProps) {
    return (
        <div className="reminder-card">
            <span>{icon}</span>
            <div>
                <strong>{title}</strong>
                <p className="muted">{time}</p>
            </div>
        </div>
    );
}

export default App;
