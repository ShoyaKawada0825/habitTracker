const STORAGE_KEY = 'habitTracker';

const habitInput = document.getElementById('habitInput');
const saveHabitBtn = document.getElementById('saveHabitBtn');
const habitInputSection = document.getElementById('habitInputSection');
const habitDisplaySection = document.getElementById('habitDisplaySection');
const habitName = document.getElementById('habitName');
const streakCount = document.getElementById('streakCount');
const doneTodayBtn = document.getElementById('doneTodayBtn');
const editHabitBtn = document.getElementById('editHabitBtn');

// データを読み込む
function loadData() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
        return JSON.parse(data);
    }
    return null;
}

// データを保存する
function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// 日付を比較する（時刻を無視）
function isSameDay(date1, date2) {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
}

// 日付の差を計算する（日単位）
function getDaysDifference(date1, date2) {
    const oneDay = 24 * 60 * 60 * 1000;
    const diffTime = Math.abs(date2 - date1);
    return Math.floor(diffTime / oneDay);
}

// 連続日数を計算する
function calculateStreak(lastDate, currentStreak) {
    if (!lastDate) return 0;

    const today = new Date();
    const last = new Date(lastDate);
    const daysDiff = getDaysDifference(today, last);

    // 今日実行した場合
    if (isSameDay(today, last)) {
        return currentStreak;
    }
    // 昨日実行した場合（連続継続）
    else if (daysDiff === 1) {
        return currentStreak + 1;
    }
    // それ以外（連続が途切れた）
    else {
        return 1; // 今日実行すれば1日目
    }
}

// 今日実行済みかチェック
function isDoneToday(lastDate) {
    if (!lastDate) return false;
    const today = new Date();
    const last = new Date(lastDate);
    return isSameDay(today, last);
}

// UIを更新する
function updateUI() {
    const data = loadData();
    
    if (!data || !data.habit) {
        // 習慣が未設定の場合
        habitInputSection.style.display = 'block';
        habitDisplaySection.classList.remove('active');
        habitInput.value = '';
    } else {
        // 習慣が設定されている場合
        habitInputSection.style.display = 'none';
        habitDisplaySection.classList.add('active');
        
        habitName.textContent = data.habit;
        
        const streak = calculateStreak(data.lastDate, data.streak || 0);
        streakCount.textContent = streak;
        
        // 今日実行済みかチェック
        const doneToday = isDoneToday(data.lastDate);
        doneTodayBtn.disabled = doneToday;
        doneTodayBtn.textContent = doneToday ? '今日は完了済み！' : '今日やった！';
    }
}

// 習慣を保存
saveHabitBtn.addEventListener('click', () => {
    const habit = habitInput.value.trim();
    if (!habit) {
        alert('習慣を入力してください');
        return;
    }

    const existingData = loadData();
    const isHabitChanged = existingData && existingData.habit !== habit;
    
    let data;
    if (isHabitChanged) {
        // 習慣が変更された場合、連続日数を0にリセットし、ボタンを有効化
        data = {
            habit: habit,
            lastDate: null,
            streak: 0
        };
    } else {
        // 習慣が同じ場合、既存のデータを引き継ぐ
        data = {
            habit: habit,
            lastDate: existingData?.lastDate || null,
            streak: existingData?.streak || 0
        };
    }
    
    saveData(data);
    updateUI();
});

// 今日やったボタン
doneTodayBtn.addEventListener('click', () => {
    const data = loadData();
    if (!data) return;

    const today = new Date();
    const lastDate = data.lastDate ? new Date(data.lastDate) : null;
    
    // 今日既に実行済みの場合は何もしない
    if (lastDate && isSameDay(today, lastDate)) {
        return;
    }
    
    // 連続日数を計算
    let newStreak;
    if (!lastDate) {
        // 初めて実行する場合、1日目
        newStreak = 1;
    } else if (getDaysDifference(today, lastDate) === 1) {
        // 昨日実行した場合、連続継続
        newStreak = (data.streak || 0) + 1;
    } else {
        // 連続が途切れた場合、1日目から
        newStreak = 1;
    }

    data.lastDate = today.toISOString();
    data.streak = newStreak;
    
    saveData(data);
    updateUI();
});

// 習慣を変更
editHabitBtn.addEventListener('click', () => {
    const data = loadData();
    if (data) {
        habitInput.value = data.habit;
    }
    habitInputSection.style.display = 'block';
    habitDisplaySection.classList.remove('active');
    habitInput.focus();
});

// Enterキーで保存
habitInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        saveHabitBtn.click();
    }
});

// 初期表示
updateUI();
