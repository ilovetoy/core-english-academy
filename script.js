/* =========================================================
   CORE 영어학원 — 인터랙션
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* 공지바 닫기 */
  const topbar = document.getElementById('topbar');
  document.getElementById('topbarClose')?.addEventListener('click', () => topbar.classList.add('is-hidden'));

  /* 헤더 sticky 그림자 */
  const header = document.getElementById('header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 모바일 메뉴 */
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  hamburger?.addEventListener('click', () => nav.classList.toggle('is-open'));
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('is-open')));

  /* 결과 배지 마퀴 — 복제로 무한 루프 */
  const rt = document.getElementById('resultsTrack');
  if (rt) rt.innerHTML += rt.innerHTML;

  /* 스크롤 등장 애니메이션 */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* 통계 숫자 카운트업 */
  const counters = document.querySelectorAll('.count');
  const animateCount = (el) => {
    const to = parseFloat(el.dataset.to);
    const decimal = parseInt(el.dataset.decimal || '0', 10);
    const suffix = el.dataset.suffix || '';
    const setFinal = () => { el.textContent = (decimal ? to.toFixed(decimal) : to.toLocaleString()) + suffix; };
    // 페이지가 보이지 않으면 rAF가 멈추므로 최종값을 바로 표시 (숫자가 0으로 멈추는 것 방지)
    if (document.visibilityState !== 'visible') { setFinal(); return; }
    const dur = 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      const val = to * eased;
      el.textContent = (decimal ? val.toFixed(decimal) : Math.floor(val).toLocaleString()) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(tick); else setFinal();
    };
    requestAnimationFrame(tick);
  };
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { animateCount(e.target); countIO.unobserve(e.target); } });
  }, { threshold: 0.5 });
  counters.forEach(c => countIO.observe(c));

  /* 좋아요 하트 토글 */
  document.querySelectorAll('.ig-ico--heart').forEach(h => {
    h.addEventListener('click', () => h.classList.toggle('liked'));
  });

  /* 다크모드 토글 */
  const themeToggle = document.getElementById('themeToggle');
  themeToggle?.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    if (next === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('core-theme', next); } catch (e) {}
  });

  /* 상담신청 폼 — 클라이언트 검증 (데모: 실제 전송 없음) */
  const form = document.getElementById('consultForm');
  const formMsg = document.getElementById('formMsg');
  if (form) {
    const phoneInput = form.elements.phone;
    // 연락처 자동 하이픈
    phoneInput?.addEventListener('input', () => {
      let v = phoneInput.value.replace(/\D/g, '').slice(0, 11);
      if (v.length > 7) v = v.replace(/(\d{3})(\d{4})(\d{1,4})/, '$1-$2-$3');
      else if (v.length > 3) v = v.replace(/(\d{3})(\d{1,4})/, '$1-$2');
      phoneInput.value = v;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.elements.name;
      const phone = form.elements.phone;
      const consent = form.elements.consent;
      let ok = true;

      [name, phone].forEach(f => f.classList.remove('invalid'));
      consent.closest('.checkbox').classList.remove('invalid');

      if (!name.value.trim()) { name.classList.add('invalid'); ok = false; }
      const digits = phone.value.replace(/\D/g, '');
      if (digits.length < 10) { phone.classList.add('invalid'); ok = false; }
      if (!consent.checked) { consent.closest('.checkbox').classList.add('invalid'); ok = false; }

      if (!ok) {
        formMsg.textContent = '입력 정보를 다시 확인해주세요. (이름·연락처·동의 필수)';
        formMsg.className = 'form-msg err';
        return;
      }

      // 데모: 실제 서버 전송 대신 성공 메시지 표시
      formMsg.textContent = '✅ 신청이 접수되었습니다! 담당 매니저가 곧 연락드릴게요.';
      formMsg.className = 'form-msg ok';
      form.querySelector('.cta__submit').textContent = '신청 완료';
      form.querySelectorAll('input, select, button').forEach(el => { el.disabled = true; });
    });
  }

  /* 후기 캐러셀 */
  const reviewTrack = document.getElementById('reviewTrack');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  if (reviewTrack && prevBtn && nextBtn) {
    let index = 0;
    const perView = () => (window.innerWidth <= 900 ? 1 : 3);
    const maxIndex = () => Math.max(0, reviewTrack.children.length - perView());
    const update = () => {
      const gap = 18;
      const step = reviewTrack.children[0].getBoundingClientRect().width + gap;
      reviewTrack.style.transform = `translateX(${-index * step}px)`;
    };
    nextBtn.addEventListener('click', () => { index = index >= maxIndex() ? 0 : index + 1; update(); });
    prevBtn.addEventListener('click', () => { index = index <= 0 ? maxIndex() : index - 1; update(); });
    window.addEventListener('resize', () => { index = Math.min(index, maxIndex()); update(); });
  }
});
