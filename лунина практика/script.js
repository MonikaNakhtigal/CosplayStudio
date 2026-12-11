document.addEventListener('DOMContentLoaded', () => {
  const defaultWorks = [
    {
      id: 1,
      title: 'Неоновый синтез',
      category: 'cyber',
      categoryName: 'КИБЕРПАНК',
      meta: 'Авторский дизайн // Винил и LED',
      author: '@nova_cos',
      likes: 284,
      img: 'img/neon.jpg'
    },
    {
      id: 2,
      title: 'Сумеречный силуэт',
      category: 'anime',
      categoryName: 'АНИМЕ',
      meta: 'Студийный свет // Парик и грим',
      author: '@kuro_art',
      likes: 419,
      img: 'img/siluet.jpg'
    },
    {
      id: 3,
      title: 'Хром и броня',
      category: 'craft',
      categoryName: 'КРАФТ',
      meta: 'EVA-foam // 3D-печать и покрас',
      author: '@steel_forge',
      likes: 630,
      img: 'img/rit.jpg'
    }
  ];

  let works = JSON.parse(localStorage.getItem('cosplay_works')) || defaultWorks;
  let currentFilter = 'all';

  const cardsGrid = document.getElementById('cardsGrid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const toast = document.getElementById('toast');

  const authModal = document.getElementById('authModal');
  const openAuthBtn = document.getElementById('openAuthBtn');
  const closeAuthBtn = document.getElementById('closeAuthBtn');
  const authTabs = document.querySelectorAll('.auth-tab');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const authMessage = document.getElementById('authMessage');
  const headerRight = document.getElementById('headerRight');
  const navProfileLink = document.getElementById('navProfileLink');

  const mainSiteView = document.getElementById('mainSiteView');
  const profileView = document.getElementById('profileView');
  const backToSiteBtn = document.getElementById('backToSiteBtn');
  const logoHomeBtn = document.getElementById('logoHomeBtn');

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem('cosplay_current_user'));
    } catch (e) {
      return null;
    }
  }

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem('cosplay_users')) || new Array();
    } catch (e) {
      return new Array();
    }
  }

  function saveWorks() {
    localStorage.setItem('cosplay_works', JSON.stringify(works));
  }

  // =========================================
  // 1. ОТРИСОВКА ГАЛЕРЕИ И ФИЛЬТРАЦИЯ
  // =========================================
  function renderGallery() {
    if (!cardsGrid) return;
    const user = getCurrentUser();
    const likedIds = (user && Array.isArray(user.likedIds)) ? user.likedIds : new Array();

    const filtered = currentFilter === 'all'
      ? works
      : works.filter(w => w.category === currentFilter);

    cardsGrid.innerHTML = '';

    filtered.forEach(work => {
      const isLiked = likedIds.includes(work.id);

      const article = document.createElement('article');
      article.className = 'studio-card';

      const thumb = document.createElement('div');
      thumb.className = 'card-thumb';

      const img = document.createElement('img');
      img.src = work.img;
      img.alt = work.title;

      const tag = document.createElement('span');
      tag.className = 'card-tag';
      tag.textContent = work.categoryName;

      thumb.appendChild(img);
      thumb.appendChild(tag);

      const body = document.createElement('div');
      body.className = 'card-body';

      const title = document.createElement('h3');
      title.textContent = work.title;

      const meta = document.createElement('p');
      meta.className = 'card-meta';
      meta.textContent = work.meta;

      const footer = document.createElement('div');
      footer.className = 'card-footer';

      const author = document.createElement('span');
      author.className = 'author';
      author.textContent = work.author;

      const likeBtn = document.createElement('button');
      likeBtn.type = 'button';
      likeBtn.className = 'like-btn' + (isLiked ? ' liked' : '');
      likeBtn.dataset.id = work.id;
      likeBtn.textContent = '★ ' + work.likes;

      footer.appendChild(author);
      footer.appendChild(likeBtn);

      body.appendChild(title);
      body.appendChild(meta);
      body.appendChild(footer);

      article.appendChild(thumb);
      article.appendChild(body);
      cardsGrid.appendChild(article);
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderGallery();
    });
  });

  if (cardsGrid) {
    cardsGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.like-btn');
      if (!btn) return;

      const user = getCurrentUser();
      if (!user) {
        showToast('Войдите в аккаунт, чтобы оценивать образы ★');
        openAuthModal('login');
        return;
      }

      const workId = Number(btn.dataset.id);
      const work = works.find(w => w.id === workId);
      if (!work) return;

      if (!Array.isArray(user.likedIds)) {
        user.likedIds = new Array();
      }

      const idx = user.likedIds.indexOf(workId);
      if (idx === -1) {
        user.likedIds.push(workId);
        work.likes += 1;
      } else {
        user.likedIds.splice(idx, 1);
        work.likes -= 1;
      }

      localStorage.setItem('cosplay_current_user', JSON.stringify(user));
      const users = getUsers();
      const uIndex = users.findIndex(u => u.email === user.email);
      if (uIndex !== -1) {
        users[uIndex] = user;
        localStorage.setItem('cosplay_users', JSON.stringify(users));
      }

      saveWorks();
      renderGallery();
    });
  }

  // =========================================
  // 2. ЛИЧНЫЙ КАБИНЕТ (ПЕРЕХОД И УПРАВЛЕНИЕ)
  // =========================================
  function openProfilePage() {
    const user = getCurrentUser();
    if (!user) return;

    mainSiteView.style.display = 'none';
    profileView.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });

    document.getElementById('profileAvatar').textContent = user.nick.replace('@', '').slice(0, 2).toUpperCase();
    document.getElementById('profileNick').textContent = user.nick;
    document.getElementById('profileEmail').textContent = user.email;
    document.getElementById('profileRole').value = user.role || 'Косплеер';
    document.getElementById('profileBio').value = user.bio || '';

    renderMyWorks();
  }

  function closeProfilePage() {
    profileView.style.display = 'none';
    mainSiteView.style.display = 'block';
    renderGallery();
  }

  if (backToSiteBtn) {
    backToSiteBtn.addEventListener('click', closeProfilePage);
  }

  if (logoHomeBtn) {
    logoHomeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeProfilePage();
    });
  }

  document.querySelectorAll('.nav-main-link').forEach(link => {
    link.addEventListener('click', () => {
      if (profileView.style.display === 'block') {
        closeProfilePage();
      }
    });
  });

  if (navProfileLink) {
    navProfileLink.addEventListener('click', (e) => {
      e.preventDefault();
      openProfilePage();
    });
  }

  const profileEditForm = document.getElementById('profileEditForm');
  if (profileEditForm) {
    profileEditForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = getCurrentUser();
      if (!user) return;

      user.role = document.getElementById('profileRole').value;
      user.bio = document.getElementById('profileBio').value.trim();

      localStorage.setItem('cosplay_current_user', JSON.stringify(user));
      const users = getUsers();
      const idx = users.findIndex(u => u.email === user.email);
      if (idx !== -1) {
        users[idx] = user;
        localStorage.setItem('cosplay_users', JSON.stringify(users));
      }

      showToast('Данные профиля сохранены!');
    });
  }

  // Добавление нового образа из личного кабинета
  const catNames = { cyber: 'КИБЕРПАНК', anime: 'АНИМЕ', craft: 'КРАФТ' };
  const addWorkForm = document.getElementById('addWorkForm');

  if (addWorkForm) {
    addWorkForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = getCurrentUser();
      if (!user) return;

      const title = document.getElementById('workTitle').value.trim();
      const category = document.getElementById('workCategory').value;
      const meta = document.getElementById('workMeta').value.trim();
      const imgUrl = document.getElementById('workImgUrl').value.trim() ||
        'https://unsplash.com';

      const newWork = {
        id: Date.now(),
        title: title,
        category: category,
        categoryName: catNames[category] || 'ОБРАЗ',
        meta: meta,
        author: user.nick,
        likes: 1,
        img: imgUrl
      };

      works.unshift(newWork);
      saveWorks();
      e.target.reset();
      renderMyWorks();
      showToast('Образ опубликован в общей галерее!');
    });
  }

  function renderMyWorks() {
    const user = getCurrentUser();
    if (!user) return;

    const myWorks = works.filter(w => w.author === user.nick);
    const totalLikes = myWorks.reduce((sum, w) => sum + w.likes, 0);

    document.getElementById('userWorksCount').textContent = myWorks.length;
    document.getElementById('userLikesCount').textContent = totalLikes;

    const listEl = document.getElementById('myWorksList');
listEl.innerHTML = '';
if (myWorks.length === 0) {
const emptyMsg = document.createElement('p');
emptyMsg.style.color = '#A89EC2';
emptyMsg.style.fontSize = '13px';
emptyMsg.textContent = 'У вас пока нет опубликованных образов. Добавьте первый выше!';
listEl.appendChild(emptyMsg);
return;
}
myWorks.forEach(w => {
const item = document.createElement('div');
item.className = 'my-work-item';
const info = document.createElement('div');
const strong = document.createElement('strong');
strong.style.color = '#F3E8FF';
strong.textContent = w.title;
const sub = document.createElement('span');
sub.style.color = '#A89EC2';
sub.style.fontSize = '12px';
sub.style.display = 'block';
sub.textContent = w.categoryName + ' • ★ ' + w.likes;
info.appendChild(strong);
info.appendChild(sub);
const delBtn = document.createElement('button');
delBtn.type = 'button';
delBtn.className = 'delete-work-btn';
delBtn.dataset.id = w.id;
delBtn.textContent = 'Удалить';
item.appendChild(info);
item.appendChild(delBtn);
listEl.appendChild(item);
});
}
const myWorksList = document.getElementById('myWorksList');
if (myWorksList) {
myWorksList.addEventListener('click', (e) => {
const delBtn = e.target.closest('.delete-work-btn');
if (!delBtn) return;
const id = Number(delBtn.dataset.id);
works = works.filter(w => w.id !== id);
saveWorks();
renderMyWorks();
showToast('Образ удален');
});
}
// =========================================
// 3. ВХОД, РЕГИСТРАЦИЯ И КНОПКА «ВЫЙТИ»
// =========================================
function showAuthMsg(text) {
authMessage.textContent = text;
authMessage.className = 'auth-message error';
}
function clearAuthMsg() {
authMessage.textContent = '';
authMessage.className = 'auth-message';
}
function openAuthModal(mode) {
const activeMode = mode || 'login';
clearAuthMsg();
authTabs.forEach(t => t.classList.toggle('active', t.dataset.mode === activeMode));
loginForm.style.display = activeMode === 'login' ? 'block' : 'none';
registerForm.style.display = activeMode === 'register' ? 'block' : 'none';
authModal.classList.add('open');
}
authTabs.forEach(tab => {
tab.addEventListener('click', () => openAuthModal(tab.dataset.mode));
});
function updateHeaderState() {
const user = getCurrentUser();
const oldBadge = document.getElementById('userBadge');
if (oldBadge) oldBadge.remove();
if (user) {
openAuthBtn.style.display = 'none';
if (navProfileLink) navProfileLink.style.display = 'inline';
const badge = document.createElement('div');
badge.id = 'userBadge';
badge.className = 'user-badge-wrap';
const profileBtn = document.createElement('button');
profileBtn.type = 'button';
profileBtn.className = 'profile-open-btn';
profileBtn.textContent = user.nick;
profileBtn.addEventListener('click', openProfilePage);
const logoutBtn = document.createElement('button');
logoutBtn.type = 'button';
logoutBtn.className = 'logout-btn';
logoutBtn.textContent = 'Выйти';
logoutBtn.addEventListener('click', () => {
localStorage.removeItem('cosplay_current_user');
updateHeaderState();
closeProfilePage();
showToast('Вы вышли из аккаунта');
});
badge.appendChild(profileBtn);
badge.appendChild(logoutBtn);
headerRight.appendChild(badge);
} else {
openAuthBtn.style.display = 'inline-flex';
if (navProfileLink) navProfileLink.style.display = 'none';
}
}
registerForm.addEventListener('submit', (e) => {
e.preventDefault();
let nick = document.getElementById('regNick').value.trim();
const email = document.getElementById('regEmail').value.trim().toLowerCase();
const pass = document.getElementById('regPass').value;
const passConfirm = document.getElementById('regPassConfirm').value;
if (!nick.startsWith('@')) nick = '@' + nick;
if (pass.length < 4) return showAuthMsg('Пароль должен быть не короче 4 символов.');
if (pass !== passConfirm) return showAuthMsg('Пароли не совпадают.');
const users = getUsers();
if (users.some(u => u.email === email || u.nick.toLowerCase() === nick.toLowerCase())) {
return showAuthMsg('Пользователь с таким Email или ником уже зарегистрирован.');
}
const newUser = {
nick: nick,
email: email,
pass: pass,
role: 'Косплеер',
bio: '',
likedIds: new Array()
};
users.push(newUser);
localStorage.setItem('cosplay_users', JSON.stringify(users));
localStorage.setItem('cosplay_current_user', JSON.stringify(newUser));
registerForm.reset();
authModal.classList.remove('open');
updateHeaderState();
openProfilePage();
showToast('Добро пожаловать в студию, ' + nick + '!');
});
loginForm.addEventListener('submit', (e) => {
e.preventDefault();
const loginVal = document.getElementById('loginUser').value.trim().toLowerCase();
const passVal = document.getElementById('loginPass').value;
const users = getUsers();
const found = users.find(u =>
(u.email === loginVal || u.nick.toLowerCase() === loginVal || u.nick.toLowerCase() === '@' + loginVal) &&
u.pass === passVal
);
if (!found) {
return showAuthMsg('Неверный логин или пароль. Проверьте данные или зарегистрируйтесь.');
}
localStorage.setItem('cosplay_current_user', JSON.stringify(found));
loginForm.reset();
authModal.classList.remove('open');
updateHeaderState();
openProfilePage();
showToast('С возвращением, ' + found.nick + '!');
});
openAuthBtn.addEventListener('click', () => openAuthModal('login'));
closeAuthBtn.addEventListener('click', () => authModal.classList.remove('open'));
authModal.addEventListener('click', (e) => {
if (e.target === authModal) authModal.classList.remove('open');
});
// =========================================
// 4. НЕЙРО-ПОМОЩНИК
// =========================================
const aiInput = document.getElementById('aiInput');
const aiForm = document.getElementById('aiForm');
const aiOutput = document.getElementById('aiOutput');
const answers = {
'Подскажи материалы для легкой брони':
'Используй EVA-foam 5 мм для основы и 2 мм для деталей. Склеивай контактным клеем Момент 88 и грунтуй перед покраской акрилом.',
'Схема света в фиолетовом неоне':
'Два контровых источника с фиолетовыми фильтрами по бокам под 45° и мягкий заполняющий свет спереди на 20% мощности.',
'Чеклист вещей на фестиваль':
'Запасные шпильки и лак для парика, клей-секунда, пудра и салфетки для грима, удобная сменная обувь и пауэрбанк.'
};
document.querySelectorAll('.ai-tag').forEach(tag => {
tag.addEventListener('click', () => {
const q = tag.dataset.q;
aiInput.value = q;
aiOutput.textContent = answers[q];
});
});
if (aiForm) {
aiForm.addEventListener('submit', (e) => {
e.preventDefault();
const q = aiInput.value.trim();
if (!q) return;
aiOutput.textContent = answers[q] || ('Рекомендация по запросу «' + q + '»: начни с подбора референсов освещения, составь список материалов и протестируй грим до съемки.');
});
}
// Первичная инициализация при загрузке
updateHeaderState();
renderGallery();
});


