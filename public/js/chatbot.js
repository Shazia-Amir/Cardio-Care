// public/js/chatbot.js
(function() {
  const STEPS = [
    null,
    { msg: "Assalamu Alaikum! 🫀 Main CARDIO CARE ka appointment assistant hoon. Kya aap appointment book karna chahte hain?", type: 'yn' },
    { msg: "Aapka poora naam batayein:", type: 'input' },
    { msg: "Aapki umar (years mein):", type: 'input' },
    { msg: "Kya problem aa rahi hai? Briefly batayein:", type: 'input' },
    { msg: "Doctor select karein:", type: 'doctors' },
    { msg: "Appointment ki date select karein:", type: 'date' },
    { msg: "Kaunsa time slot prefer karein ge?", type: 'slots' },
    { msg: "Confirm karein — appointment book karein?", type: 'confirm' }
  ];

  let state = { step: 1, data: {}, doctors: [] };
  let isOpen = false;

  function init() {
    const toggle = document.getElementById('chatbot-toggle');
    const closeBtn = document.getElementById('chatbot-close');
    const window_ = document.getElementById('chatbot-window');
    const sendBtn = document.getElementById('chat-send');
    const input = document.getElementById('chat-input');

    if (!toggle) return;
    toggle.addEventListener('click', () => { isOpen = !isOpen; window_.classList.toggle('open', isOpen); if (isOpen && state.step === 1) { setTimeout(() => botMessage(STEPS[1].msg, 'yn'), 400); state.step = 1.5; } });
    if (closeBtn) closeBtn.addEventListener('click', () => { isOpen = false; window_.classList.remove('open'); });
    if (sendBtn) sendBtn.addEventListener('click', sendUserMessage);
    if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendUserMessage(); } });
  }

  function sendUserMessage() {
    const input = document.getElementById('chat-input');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    userMessage(text);
    processStep(text);
  }

  function processStep(input) {
    const s = state.step;
    if (s === 1.5) {
      if (/ha|yes|haan|ji|ok/i.test(input)) { state.step = 2; setTimeout(() => botMessage(STEPS[2].msg), 600); }
      else { setTimeout(() => botMessage("Theek hai! Jab zaroorat ho tab aayein. Sehat ka khayal rakhein 💙"), 600); }
      return;
    }
    if (s === 2) { state.data.name = input; state.step = 3; setTimeout(() => botMessage(STEPS[3].msg), 600); return; }
    if (s === 3) { state.data.age = input; state.step = 4; setTimeout(() => botMessage(STEPS[4].msg), 600); return; }
    if (s === 4) { state.data.reason = input; state.step = 5; showTyping(); setTimeout(() => loadDoctors(), 800); return; }
    if (s === 6) {
      const d = new Date(input);
      if (isNaN(d.getTime())) { botMessage("Please valid date format use karein (YYYY-MM-DD):"); return; }
      state.data.date = input; state.step = 7; setTimeout(() => showSlots(), 600); return;
    }
    if (s === 8.5) {
      if (/ha|yes|confirm|ji|ok/i.test(input)) { bookAppointment(); }
      else { botMessage("Theek hai, booking cancel kar diya. Dobara shuru karein?", 'yn2'); }
      return;
    }
  }

  async function loadDoctors() {
    hideTyping();
    const res = await apiCall('GET', '/doctors');
    state.doctors = res?.data || [];
    if (!state.doctors.length) { botMessage("Sorry, abhi koi doctor available nahi hai."); return; }
    const container = document.createElement('div');
    container.className = 'step-options';
    state.doctors.slice(0, 5).forEach(doc => {
      const btn = document.createElement('button');
      btn.className = 'step-option';
      btn.innerHTML = `👨‍⚕️ <strong>${doc.name}</strong> — ${doc.specialty}<br><small>⭐ ${doc.rating} | PKR ${doc.fee?.toLocaleString()}</small>`;
      btn.addEventListener('click', () => {
        state.data.doctorId = doc._id;
        state.data.doctorName = doc.name;
        userMessage(`${doc.name} (${doc.specialty})`);
        state.step = 6;
        botMessage(STEPS[6].msg, 'date');
      });
      container.appendChild(btn);
    });
    addBotBubble(STEPS[5].msg, container);
    state.step = 5.5;
  }

  function showSlots() {
    const slots = ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'];
    const container = document.createElement('div');
    container.className = 'step-options';
    slots.forEach(slot => {
      const btn = document.createElement('button');
      btn.className = 'step-option';
      btn.textContent = `🕐 ${slot}`;
      btn.addEventListener('click', () => {
        state.data.timeSlot = slot;
        userMessage(slot);
        state.step = 8;
        showConfirmation();
      });
      container.appendChild(btn);
    });
    addBotBubble(STEPS[7].msg, container);
  }

  function showConfirmation() {
    const summary = `
📋 <strong>Appointment Summary:</strong><br>
👤 Patient: ${state.data.name}<br>
👨‍⚕️ Doctor: ${state.data.doctorName}<br>
📅 Date: ${state.data.date}<br>
🕐 Time: ${state.data.timeSlot}<br>
📝 Reason: ${state.data.reason}<br><br>
<em>Confirm karein? (yes/no)</em>`;
    botMessage(summary);
    state.step = 8.5;
  }

  async function bookAppointment() {
    showTyping();
    const res = await apiCall('POST', '/appointments', {
      doctor: state.data.doctorId,
      date: state.data.date,
      timeSlot: state.data.timeSlot,
      reason: state.data.reason
    });
    hideTyping();
    if (res?.success) {
      botMessage(`✅ <strong>Appointment confirmed!</strong><br>Dear ${state.data.name}, aapki appointment ${state.data.doctorName} ke saath ${state.data.date} ko ${state.data.timeSlot} par book ho gayi hai.<br><br>Sehat rehein! 💙`);
      state = { step: 1, data: {}, doctors: [] };
    } else {
      botMessage(`❌ Booking fail ho gayi: ${res?.message || 'Please dobara try karein'}`);
    }
  }

  function botMessage(text, extra) {
    addBotBubble(text, extra === 'yn' ? createYNButtons() : extra === 'date' ? createDateInput() : null);
  }

  function addBotBubble(text, extraEl) {
    const msgs = document.getElementById('chat-messages');
    if (!msgs) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'message bot animate-in';
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = text;
    wrapper.appendChild(bubble);
    if (extraEl) wrapper.appendChild(extraEl);
    const time = document.createElement('div');
    time.className = 'time';
    time.textContent = new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' });
    wrapper.appendChild(time);
    msgs.appendChild(wrapper);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function userMessage(text) {
    const msgs = document.getElementById('chat-messages');
    if (!msgs) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'message user animate-in';
    wrapper.innerHTML = `<div class="bubble">${text}</div><div class="time">${new Date().toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'})}</div>`;
    msgs.appendChild(wrapper);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function createYNButtons() {
    const c = document.createElement('div');
    c.className = 'step-options';
    c.style.flexDirection = 'row';
    ['✅ Haan, book karein', '❌ Nahi, shukriya'].forEach((label, i) => {
      const btn = document.createElement('button');
      btn.className = 'step-option';
      btn.textContent = label;
      btn.addEventListener('click', () => { userMessage(label); processStep(i === 0 ? 'yes' : 'no'); c.remove(); });
      c.appendChild(btn);
    });
    return c;
  }

  function createDateInput() {
    const c = document.createElement('div');
    c.style.marginTop = '6px';
    const inp = document.createElement('input');
    inp.type = 'date';
    inp.className = 'form-control';
    inp.style.fontSize = '12px';
    const min = new Date(); min.setDate(min.getDate() + 1);
    inp.min = min.toISOString().split('T')[0];
    inp.addEventListener('change', () => {
      if (inp.value) { userMessage(inp.value); state.data.date = inp.value; state.step = 7; c.remove(); showSlots(); }
    });
    c.appendChild(inp);
    return c;
  }

  function showTyping() {
    const msgs = document.getElementById('chat-messages');
    if (!msgs) return;
    const d = document.createElement('div');
    d.className = 'message bot'; d.id = 'typing-indicator';
    d.innerHTML = '<div class="bubble typing-indicator"><span></span><span></span><span></span></div>';
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
  }

  function hideTyping() {
    const t = document.getElementById('typing-indicator');
    if (t) t.remove();
  }

  // Quick reply buttons
  document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const text = btn.textContent;
      userMessage(text);
      processStep(text);
    });
  });

  document.addEventListener('DOMContentLoaded', init);
  if (document.readyState !== 'loading') init();
})();
