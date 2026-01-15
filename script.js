// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-analytics.js";
import { 
    getDatabase, 
    ref, 
    push, 
    set, 
    onValue, 
    off, 
    remove, 
    update
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-database.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBSDwvEaWziq5PliBeLRubzPMiIha65SBM",
    authDomain: "realtime-912fc.firebaseapp.com",
    projectId: "realtime-912fc",
    storageBucket: "realtime-912fc.firebasestorage.app",
    messagingSenderId: "352803853130",
    appId: "1:352803853130:web:83fae2b68bbaa06c0527b3",
    databaseURL: "https://realtime-912fc-default-rtdb.firebaseio.com/"
    
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getDatabase(app);

// Firebase 연결 확인
console.log('🔥 Firebase 초기화 완료');
console.log('프로젝트 ID:', firebaseConfig.projectId);
console.log('Realtime Database:', db);

// 할일 데이터 저장소
let todos = [];
let currentFilter = 'all';
let todosRef = null; // Realtime Database 참조

// DOM 요소 가져오기
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const filterBtns = document.querySelectorAll('.filter-btn');
const todoCount = document.getElementById('todoCount');
const completedCount = document.getElementById('completedCount');

// Realtime Database에서 할일 실시간으로 불러오기
function loadTodos() {
    try {
        todosRef = ref(db, 'todos');
        
        // 기존 리스너가 있으면 해제
        if (todosRef) {
            off(todosRef);
        }
        
        // 실시간 리스너 설정 - 데이터베이스 변경사항을 실시간으로 감지
        onValue(todosRef, (snapshot) => {
            todos = [];
            
            if (snapshot.exists()) {
                const data = snapshot.val();
                
                // 객체를 배열로 변환
                Object.keys(data).forEach((key) => {
                    todos.push({
                        id: key,
                        text: data[key].text || '',
                        completed: data[key].completed || false,
                        createdAt: data[key].createdAt || new Date().toISOString()
                    });
                });
                
                // createdAt 기준으로 정렬 (클라이언트 측)
                todos.sort((a, b) => {
                    const dateA = new Date(a.createdAt);
                    const dateB = new Date(b.createdAt);
                    return dateB - dateA; // 최신순
                });
            }
            
            console.log('✅ Firebase에서 할일 데이터를 가져왔습니다:', todos.length + '개');
            console.log('할일 목록:', todos);
            renderTodos();
        }, (error) => {
            console.error('❌ 할일을 불러오는 중 오류가 발생했습니다:', error);
            console.error('에러 코드:', error.code);
            console.error('에러 메시지:', error.message);
            
            alert('할일을 불러오는 중 오류가 발생했습니다: ' + error.message);
        });
        
        console.log('✅ Firebase 연결 완료 - 실시간 리스너 활성화');
        
    } catch (error) {
        console.error('❌ 할일 리스너 설정 중 오류가 발생했습니다:', error);
        alert('할일 리스너 설정 중 오류가 발생했습니다: ' + error.message);
    }
}

// 통계 업데이트
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    todoCount.textContent = `전체: ${total}개`;
    completedCount.textContent = `완료: ${completed}개`;
}

// 할일 추가 (Firebase Realtime Database 사용)
async function addTodo() {
    const text = todoInput.value.trim();
    if (text === '') {
        alert('할일을 입력해주세요!');
        return;
    }

    // 버튼 비활성화 (중복 추가 방지)
    addBtn.disabled = true;
    addBtn.textContent = '추가 중...';

    try {
        // Firebase Realtime Database에 할일 추가
        const newTodo = {
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        console.log('📤 Firebase에 할일 추가 시도:', newTodo);

        // Realtime Database의 'todos' 경로에 새 항목 추가 (자동 키 생성)
        const newTodoRef = push(ref(db, 'todos'), newTodo);
        
        console.log('✅ 할일이 Firebase에 성공적으로 추가되었습니다!');
        console.log('항목 키:', newTodoRef.key);
        console.log('항목 데이터:', newTodo);
        
        // onValue가 자동으로 UI를 업데이트하므로 로컬 배열 수정 불필요
        // 하지만 즉시 반응성을 위해 입력 필드만 초기화
        todoInput.value = '';
        todoInput.focus();
        
    } catch (error) {
        console.error('❌ 할일을 추가하는 중 오류가 발생했습니다:', error);
        console.error('에러 코드:', error.code);
        console.error('에러 메시지:', error.message);
        
        // 권한 오류인 경우 안내
        if (error.code === 'PERMISSION_DENIED' || error.code === 'permission-denied') {
            alert('Realtime Database 보안 규칙 때문에 접근이 거부되었습니다.\n\nFirebase 콘솔에서 보안 규칙을 확인해주세요.\n\n에러: ' + error.message);
        } else {
            alert('할일을 추가하는 중 오류가 발생했습니다: ' + error.message);
        }
    } finally {
        // 버튼 다시 활성화
        addBtn.disabled = false;
        addBtn.textContent = '추가';
    }
}

// 할일 삭제
async function deleteTodo(id) {
    if (confirm('정말 삭제하시겠습니까?')) {
        try {
            await remove(ref(db, `todos/${id}`));
            // onValue가 자동으로 UI를 업데이트함
            console.log('할일이 Firebase에서 삭제되었습니다:', id);
        } catch (error) {
            console.error('할일을 삭제하는 중 오류가 발생했습니다:', error);
            alert('할일을 삭제하는 중 오류가 발생했습니다: ' + error.message);
        }
    }
}

// 할일 완료 상태 토글
async function toggleTodo(id) {
    try {
        const todo = todos.find(todo => todo.id === id);
        const newCompleted = !todo.completed;
        
        await update(ref(db, `todos/${id}`), {
            completed: newCompleted
        });
        
        // onValue가 자동으로 UI를 업데이트함
        console.log('할일 상태가 Firebase에서 업데이트되었습니다:', id, newCompleted);
    } catch (error) {
        console.error('할일 상태를 변경하는 중 오류가 발생했습니다:', error);
        alert('할일 상태를 변경하는 중 오류가 발생했습니다: ' + error.message);
    }
}

// 할일 수정 모드 시작
function startEdit(id) {
    const todoItem = document.querySelector(`[data-id="${id}"]`);
    const todoText = todoItem.querySelector('.todo-text');
    const currentText = todos.find(todo => todo.id === id).text;
    
    // 입력 필드로 변경
    todoText.contentEditable = true;
    todoText.classList.add('editing');
    todoText.focus();
    
    // 텍스트 선택
    const range = document.createRange();
    range.selectNodeContents(todoText);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);

    // Enter 키로 저장, Esc 키로 취소
    todoText.addEventListener('keydown', function handleKeydown(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            finishEdit(id, todoText.textContent.trim());
            todoText.removeEventListener('keydown', handleKeydown);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            todoText.textContent = currentText;
            finishEdit(id, currentText);
            todoText.removeEventListener('keydown', handleKeydown);
        }
    });

    // 포커스가 벗어나면 저장
    todoText.addEventListener('blur', function handleBlur() {
        finishEdit(id, todoText.textContent.trim());
        todoText.removeEventListener('blur', handleBlur);
        todoText.removeEventListener('keydown', handleKeydown);
    });
}

// 할일 수정 완료
async function finishEdit(id, newText) {
    if (newText === '') {
        alert('할일 내용이 비어있을 수 없습니다!');
        const todo = todos.find(todo => todo.id === id);
        newText = todo.text;
    }

    try {
        await update(ref(db, `todos/${id}`), {
            text: newText
        });
        
        // onValue가 자동으로 UI를 업데이트함
        console.log('할일이 Firebase에서 수정되었습니다:', id);
    } catch (error) {
        console.error('할일을 수정하는 중 오류가 발생했습니다:', error);
        alert('할일을 수정하는 중 오류가 발생했습니다: ' + error.message);
    }
}

// 필터링된 할일 목록 가져오기
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// 할일 목록 렌더링
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    if (filteredTodos.length === 0) {
        const emptyMessage = currentFilter === 'all' 
            ? '할일이 없습니다. 새로운 할일을 추가해보세요!' 
            : currentFilter === 'active'
            ? '진행중인 할일이 없습니다.'
            : '완료된 할일이 없습니다.';
        
        todoList.innerHTML = `<div class="empty-state">${emptyMessage}</div>`;
    } else {
        todoList.innerHTML = filteredTodos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <input 
                    type="checkbox" 
                    class="todo-checkbox" 
                    data-id="${todo.id}"
                    ${todo.completed ? 'checked' : ''}
                >
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <div class="todo-actions">
                    <button class="btn-edit" data-id="${todo.id}">수정</button>
                    <button class="btn-delete" data-id="${todo.id}">삭제</button>
                </div>
            </div>
        `).join('');
        
        // 이벤트 위임을 사용하여 이벤트 리스너 추가
        attachEventListeners();
    }
    
    updateStats();
}

// 이벤트 리스너 연결 (이벤트 위임 사용)
function attachEventListeners() {
    // 체크박스 클릭 이벤트
    todoList.querySelectorAll('.todo-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const id = e.target.dataset.id;
            toggleTodo(id);
        });
    });
    
    // 수정 버튼 클릭 이벤트
    todoList.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            startEdit(id);
        });
    });
    
    // 삭제 버튼 클릭 이벤트
    todoList.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            deleteTodo(id);
        });
    });
}

// HTML 이스케이프 (XSS 방지)
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 필터 변경
function setFilter(filter) {
    currentFilter = filter;
    
    // 필터 버튼 활성화 상태 업데이트
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTodos();
}

// 이벤트 리스너
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

// Firebase 연결 테스트
function testFirebaseConnection() {
    return new Promise((resolve) => {
        try {
            console.log('🔍 Firebase 연결 테스트 시작...');
            const testRef = ref(db, 'todos');
            
            // 한 번만 읽어서 연결 테스트
            onValue(testRef, (snapshot) => {
                console.log('✅ Firebase 연결 성공!');
                if (snapshot.exists()) {
                    const data = snapshot.val();
                    const count = Object.keys(data).length;
                    console.log('현재 할일 개수:', count);
                } else {
                    console.log('현재 할일 개수: 0');
                }
                resolve(true);
            }, (error) => {
                console.error('❌ Firebase 연결 실패:', error);
                console.error('에러 코드:', error.code);
                console.error('에러 메시지:', error.message);
                
                if (error.code === 'PERMISSION_DENIED' || error.code === 'permission-denied') {
                    alert('⚠️ Realtime Database 보안 규칙 오류!\n\nFirebase 콘솔에서 다음 규칙을 설정해주세요:\n\n{\n  "rules": {\n    "todos": {\n      ".read": true,\n      ".write": true\n    }\n  }\n}');
                }
                resolve(false);
            }, { onlyOnce: true });
            
        } catch (error) {
            console.error('❌ Firebase 연결 실패:', error);
            resolve(false);
        }
    });
}

// 앱 초기화
testFirebaseConnection().then((connected) => {
    if (connected) {
        loadTodos();
    } else {
        todoList.innerHTML = '<div class="empty-state">⚠️ Firebase 연결에 실패했습니다. 콘솔을 확인해주세요.</div>';
    }
});
