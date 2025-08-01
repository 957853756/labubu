document.addEventListener('DOMContentLoaded', function() {
    // --- 核心变量 ---
    const mainContent = document.getElementById('main-content');
    const navButtons = document.querySelectorAll('.nav-btn');

    // --- 核心功能函数 ---
    async function loadPage(pageName) {
        const pagePath = `pages/${pageName}.html`;
        try {
            const response = await fetch(pagePath);
            if (!response.ok) throw new Error(`无法加载页面: ${pagePath}`);
            mainContent.innerHTML = await response.text();
            // 关键：每次加载完页面，都调用一次初始化函数，为新内容绑定专属逻辑
            initializePageScripts(pageName);
        } catch (error) {
            console.error('加载页面时出错:', error);
            mainContent.innerHTML = `<p style="color: red; text-align: center; padding: 40px;">页面加载失败，请检查文件路径是否正确。</p>`;
        }
    }

    // --- 页面专属脚本初始化函数 (所有需要复杂绑定的逻辑) ---
    function initializePageScripts(pageName) {
        // --- 模块三: 真人帮助中心的复杂逻辑 ---
        if (pageName === 'help') {
            // -- 获取所有交互元素 --
            const phoneSupportBtn = document.getElementById('phone-support-btn');
            const chatSupportBtn = document.getElementById('chat-support-btn');
            const scheduleCallbackBtn = document.getElementById('schedule-callback-btn');
            const familyAssistBtn = document.getElementById('family-assist-btn');
            const chatPopup = document.getElementById('chat-popup');
            const schedulePopup = document.getElementById('schedule-popup');
            const officialCallScreen = document.getElementById('official-call-screen');
            const familyCallScreen = document.getElementById('family-call-screen');
            const closeChatBtn = document.getElementById('close-chat-btn');
            const closeScheduleBtn = document.getElementById('close-schedule-btn');
            
            // 【修改点】将所有onclick逻辑移到这里统一管理
            if(phoneSupportBtn) phoneSupportBtn.addEventListener('click', () => officialCallScreen.style.display = 'flex');
            if(chatSupportBtn) chatSupportBtn.addEventListener('click', () => chatPopup.style.display = 'flex');
            if(scheduleCallbackBtn) scheduleCallbackBtn.addEventListener('click', () => schedulePopup.style.display = 'flex');
            if(familyAssistBtn) familyAssistBtn.addEventListener('click', () => familyCallScreen.style.display = 'flex');
            if(closeChatBtn) closeChatBtn.addEventListener('click', () => chatPopup.style.display = 'none');
            if(closeScheduleBtn) closeScheduleBtn.addEventListener('click', () => schedulePopup.style.display = 'none');

            // -- 预约回电弹窗内部的逻辑 --
            const timeSlots = document.querySelectorAll('.time-slot-btn');
            const confirmScheduleBtn = document.getElementById('confirm-schedule-btn');

            timeSlots.forEach(btn => {
                btn.addEventListener('click', (event) => {
                    timeSlots.forEach(b => b.classList.remove('active'));
                    event.currentTarget.classList.add('active');
                });
            });

            if (confirmScheduleBtn) {
                confirmScheduleBtn.addEventListener('click', () => {
                    const activeSlot = document.querySelector('.time-slot-btn.active');
                    if (activeSlot) {
                        alert(`Your callback has been successfully scheduled for ${activeSlot.textContent.trim()}. We will contact you then.`);
                        schedulePopup.style.display = 'none';
                    } else {
                        alert('Please select a preferred time slot first.');
                    }
                });
            }
            
            // -- 聊天窗口逻辑 --
            const sendBtn = document.getElementById('send-chat-btn');
            const userInput = document.getElementById('user-chat-input');
            const messagesContainer = document.getElementById('chat-messages-container');
            if(sendBtn && userInput && messagesContainer) {
                 const sendMessage = () => {
                    const text = userInput.value.trim();
                    if (text === '') return;
                    const sentMessageDiv = document.createElement('div');
                    sentMessageDiv.className = 'message sent';
                    sentMessageDiv.textContent = text;
                    messagesContainer.appendChild(sentMessageDiv);
                    userInput.value = '';
                    messagesContainer.scrollTop = messagesContainer.scrollHeight;
                    setTimeout(() => {
                        const receivedMessageDiv = document.createElement('div');
                        receivedMessageDiv.className = 'message received';
                        receivedMessageDiv.textContent = "Thank you. An agent will be with you shortly.";
                        messagesContainer.appendChild(receivedMessageDiv);
                        messagesContainer.scrollTop = messagesContainer.scrollHeight;
                    }, 1200);
                };
                sendBtn.addEventListener('click', sendMessage);
                userInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });
            }
        }
    }


    // --- 事件监听器 ---

    // 1. 监听底部导航栏的点击
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.classList.contains('active')) return;
            navButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const pageName = button.dataset.page;
            loadPage(pageName);
        });
    });
    
    // 2. 使用全局事件委托，处理所有简单的、跨页面的点击事件
    document.body.addEventListener('click', function(event) {
        const target = event.target;

        // --- 查找用户可能点击的各种目标 ---
        const pageLinkButton = target.closest('[data-next-step], [data-back-to]');
        
        // 【模块一的目标】
        const havingTroubleBtn = target.closest('#having-trouble-btn');
        const closeModePopup = target.closest('#close-mode-popup');
        const voiceAnalysisBtn = target.closest('.mode-option-btn'); // 简化选择
        const suspiciousTopicBtn = target.closest('#topic-suspicious');
        
        // 【模块二的目标】
        const startClaimButton = target.closest('#start-new-claim-btn');
        const claimCard = target.closest('.card[data-claim-id]');
        const micButton = target.closest('#mic-btn');
        const stopListeningButton = target.closest('#stop-listening-btn');
        const exportPdfButton = target.closest('#export-pdf-btn');
        const closeSuccessButton = target.closest('#close-success-popup');

        // 【模块四的目标】
        const articleCard = target.closest('.content-card[data-article-id]');
        const bookmarkButton = target.closest('.bookmark-btn[data-bookmark-id]');
        const slicerButton = target.closest('.slicer-btn[data-category]');
        const searchMicButton = target.closest('.search-bar .fa-microphone');
        const stopSearchListeningButton = target.closest('#stop-search-listening-btn');
        

        // --- 根据不同的目标执行不同的操作 ---

        // A. 处理所有通用的页面跳转 (data-next-step, data-back-to)
        if (pageLinkButton) {
            event.preventDefault();
            const nextPage = pageLinkButton.dataset.nextStep;
            const backPage = pageLinkButton.dataset.backTo;
            if (nextPage) {
                loadPage(nextPage);
            } else if (backPage) {
                loadPage(backPage);
                navButtons.forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.page === backPage);
                });
            }
        }
        
        // --- 模块一 (首页) 的交互逻辑 ---
        if (havingTroubleBtn) {
            document.getElementById('mode-select-popup')?.classList.remove('hidden');
        }
        if (closeModePopup) {
            document.getElementById('mode-select-popup')?.classList.add('hidden');
        }
        if (voiceAnalysisBtn) { 
             document.getElementById('mode-select-popup')?.classList.add('hidden');
             setTimeout(() => { loadPage('home/triage_suspicious'); }, 300);
        }
        if (suspiciousTopicBtn) {
            loadPage('home/triage_suspicious');
        }

        // --- 模块二 (维权支持中心) 的交互逻辑 ---
        if (startClaimButton) { loadPage('rights/workflow_step1'); }
        if (claimCard) {
            const claimId = claimCard.dataset.claimId;
            if (claimId === 'myer-claim') { loadPage('rights/details'); }
            else if (claimId === 'telstra-claim') { loadPage('rights/details-telstra'); }
        }
        if (micButton) { document.getElementById('listening-popup')?.classList.remove('hidden'); }
        if (stopListeningButton) { document.getElementById('listening-popup')?.classList.add('hidden'); }
        if (exportPdfButton) { document.getElementById('download-success-popup')?.classList.remove('hidden'); }
        if (closeSuccessButton) { document.getElementById('download-success-popup')?.classList.add('hidden'); }

        // --- 模块四 (资讯社区) 的交互逻辑 ---
        if (articleCard) { loadPage('community/article_detail'); }
        if (bookmarkButton) {
            event.stopPropagation();
            const icon = bookmarkButton.querySelector('i');
            icon.classList.toggle('far');
            icon.classList.toggle('fas');
            bookmarkButton.classList.toggle('saved');
        }
        if (searchMicButton) { document.getElementById('search-listening-popup')?.classList.remove('hidden'); }
        if (stopSearchListeningButton) { document.getElementById('search-listening-popup')?.classList.add('hidden'); }
        if (slicerButton) {
            document.querySelectorAll('.slicer-btn').forEach(btn => btn.classList.remove('active'));
            slicerButton.classList.add('active');
            const selectedCategory = slicerButton.dataset.category;
            document.querySelectorAll('#content-list .content-card').forEach(card => {
                const cardCategories = card.dataset.categories?.split(' ') || [];
                card.style.display = (selectedCategory === 'all' || cardCategories.includes(selectedCategory)) ? 'flex' : 'none';
            });
        }
    });

    // --- 初始加载 ---
    function initializeApp() {
        document.querySelector('.nav-btn[data-page="home"]').classList.add('active');
        loadPage('home');
    }

    initializeApp();
});