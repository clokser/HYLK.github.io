const navSlide = () => {
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');
    const navLinks = document.querySelectorAll('.nav-links li');

    burger.addEventListener('click', () => {
        // Toggle Nav
        nav.classList.toggle('nav-active');

        // Animate Links
        navLinks.forEach((link, index) => {
            if (link.style.animation) {
                link.style.animation = '';
            } else {
                link.style.animation = `navLinkFade 0.5s ease forwards ${index / 7 + 0.3}s`;
            }
        });

        // Burger Animation
        burger.classList.toggle('toggle');
    });
}

const formHandler = () => {
    const form = document.getElementById('contact-form');
    if(form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('感谢您的留言！我们已收到您的信息。');
            form.reset();
        });
    }
}

const smoothScroll = () => {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
}

const enhanceNavClose = () => {
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');
    const linkEls = document.querySelectorAll('.nav-links li a');
    
    if (!burger || !nav) return;

    linkEls.forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('nav-active');
            burger.classList.remove('toggle');
            document.querySelectorAll('.nav-links li').forEach(l => l.style.animation = '');
        });
    });
}

const themeInit = () => {
    const body = document.body;
    const btn = document.querySelector('.theme-toggle');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem('theme');
    const setTheme = t => {
        body.classList.toggle('theme-dark', t === 'dark');
        body.classList.toggle('theme-light', t === 'light');
    };
    setTheme(saved ? saved : (prefersDark ? 'dark' : 'light'));
    if (btn) {
        btn.addEventListener('click', () => {
            const next = body.classList.contains('theme-dark') ? 'light' : 'dark';
            setTheme(next);
            localStorage.setItem('theme', next);
        });
    }
}

const backToTopInit = () => {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    const toggle = () => {
        if (window.scrollY > 300) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    };
    window.addEventListener('scroll', toggle);
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    toggle();
}

const timelineInit = () => {
    // Scroll Animation
    const items = document.querySelectorAll('.timeline-item');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.2 });
    
    items.forEach(item => {
        observer.observe(item);
    });
    
    // Click Interaction
    const contents = document.querySelectorAll('.timeline-content');
    contents.forEach(content => {
        content.addEventListener('click', () => {
            // Close others
            contents.forEach(c => {
                if (c !== content) c.classList.remove('active');
            });
            content.classList.toggle('active');
        });
    });
}

// 全屏详情模态框逻辑
const modalInit = () => {
    // 创建模态框 DOM
    if (!document.getElementById('fullscreenModal')) {
        const modalHTML = `
            <div id="fullscreenModal" class="fullscreen-modal">
                <button class="close-modal-btn" aria-label="关闭详情">&times;</button>
                <div class="modal-content-container">
                    <div id="modalBody"></div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    const modal = document.getElementById('fullscreenModal');
    const modalBody = document.getElementById('modalBody');
    const closeBtn = document.querySelector('.close-modal-btn');
    const body = document.body;

    // 关闭模态框函数
    const closeModal = () => {
        modal.classList.remove('active');
        body.style.overflow = ''; // 恢复滚动
        // 稍微延迟清空内容，避免动画时闪烁
        setTimeout(() => {
            modalBody.innerHTML = '';
        }, 300);
    };

    // 绑定关闭按钮事件
    closeBtn.addEventListener('click', closeModal);

    // ESC 键关闭
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // 绑定触发器事件
    // 使用事件委托或者在 DOMContentLoaded 后绑定
    // 这里我们查找所有带有 .js-detail-trigger 的元素
    const triggers = document.querySelectorAll('.js-detail-trigger');
    triggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            
            // 获取标题（用于查找数据）
            // 优先从 data-title 获取，如果没有则尝试解析 href 中的参数
            let title = trigger.getAttribute('data-title');
            
            if (!title) {
                // 尝试从 href 解析: detail.html?type=xxx&title=yyy
                const href = trigger.getAttribute('href');
                if (href && href.includes('title=')) {
                    const urlParams = new URLSearchParams(href.split('?')[1]);
                    title = urlParams.get('title');
                }
            }

            if (title && window.contentData && window.contentData[title]) {
                // 填充内容
                // 如果是英雄详情等复杂结构，直接插入；如果是简单的文本，可能需要包装一下
                // data.js 中的数据已经是 HTML 字符串了
                
                // 如果内容不包含标题，我们可以手动加一个标题
                let content = window.contentData[title];
                
                // 简单判断一下是否包含 h2 或 h3 标题，如果没有则添加
                if (!content.includes('<h2') && !content.includes('<h3') && !content.includes('hero-header')) {
                    content = `<h2>${title}</h2>` + content;
                }

                modalBody.innerHTML = content;
                
                // 显示模态框
                modal.classList.add('active');
                body.style.overflow = 'hidden'; // 禁止背景滚动
            } else {
                console.warn('未找到相关数据:', title);
                // 如果没找到数据，可以选择回退到默认跳转，或者提示
                // window.location.href = trigger.getAttribute('href');
            }
        });
    });
}

const app = () => {
    navSlide();
    formHandler();
    smoothScroll();
    enhanceNavClose();
    themeInit();
    backToTopInit();
    timelineInit();
    modalInit(); // 初始化模态框
}

app();
