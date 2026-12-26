const DATA_DIR = 'src/data/';

const courseCache = {};

export async function loadCourseData(courseId = 'c') {
    if (courseCache[courseId]) return courseCache[courseId];

    // Fast memory return from preloaded COURSES_DATA (essential for file:// protocol, instant for offline)
    if (typeof window !== 'undefined' && window.COURSES_DATA && window.COURSES_DATA[courseId]) {
        courseCache[courseId] = window.COURSES_DATA[courseId];
        return courseCache[courseId];
    }

    const url = `${DATA_DIR}${courseId}.json`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to load course data for ${courseId}`);
        const data = await response.json();
        courseCache[courseId] = data;
        return data;
    } catch (error) {
        if (typeof window !== 'undefined' && window.COURSES_DATA && window.COURSES_DATA[courseId]) {
            courseCache[courseId] = window.COURSES_DATA[courseId];
            return courseCache[courseId];
        }
        console.error(`Error loading course ${courseId}:`, error);
        throw error;
    }
}

export async function loadChapterList(courseId = 'c') {
    const data = await loadCourseData(courseId);
    return (data.chapters || []).map(c => ({ id: c.chapterId, title: c.chapterTitle }));
}

export async function loadAllChapters(courseId = 'c') {
    const data = await loadCourseData(courseId);
    return data.chapters || [];
}

export async function loadProjects(courseId = 'c') {
    const data = await loadCourseData(courseId);
    return data.projects || [];
}

const tutorialCache = {};

export async function loadTutorialData(tutorialId) {
    if (tutorialCache[tutorialId]) return tutorialCache[tutorialId];

    if (typeof window !== 'undefined' && window.TUTORIALS_DATA && window.TUTORIALS_DATA[tutorialId]) {
        tutorialCache[tutorialId] = window.TUTORIALS_DATA[tutorialId];
        return tutorialCache[tutorialId];
    }

    const url = `${DATA_DIR}tutorials/${tutorialId}.json`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to load tutorial data for ${tutorialId}`);
        const data = await response.json();
        tutorialCache[tutorialId] = data;
        return data;
    } catch (error) {
        if (typeof window !== 'undefined' && window.TUTORIALS_DATA && window.TUTORIALS_DATA[tutorialId]) {
            tutorialCache[tutorialId] = window.TUTORIALS_DATA[tutorialId];
            return tutorialCache[tutorialId];
        }
        console.error(`Error loading tutorial ${tutorialId}:`, error);
        throw error;
    }
}
