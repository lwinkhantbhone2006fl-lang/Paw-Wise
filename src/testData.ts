export type Screen =
    | "intro"
    | "signup"
    | "login"
    | "dog-profile"
    | "home"
    | "dog-park"
    | "vet"
    | "meet-up"
    | "paw-ai"
    | "reminders"
    | "test-complete";

export type TestData = {
    student: string;
    sessionid: number;
    project: string;
    task1_time: number;
    task2_time: number;
    task3_time: number;
    task4_time: number;
    errors: number;
    completed: boolean;
    points: number;
};

export const API_ENDPOINT = "https://studentwebspace.de";

export function createTestData(student = "tester"): TestData {
    return {
        student,
        sessionid: Date.now(),
        project: "paw_wise_pet_owner_app",
        task1_time: 0,
        task2_time: 0,
        task3_time: 0,
        task4_time: 0,
        errors: 0,
        completed: false,
        points: 0,
    };
}

export function buildFinalData(
    testData: TestData,
    taskCompleted: Record<string, boolean>,
): TestData {
    const finishedTasks = Object.values(taskCompleted).filter(Boolean).length;
    const errorPenalty = Math.min(testData.errors, 5);
    const points = Math.max(1, Math.min(10, finishedTasks * 2.5 - errorPenalty));

    return {
        ...testData,
        completed: true,
        points: Math.round(points),
    };
}
