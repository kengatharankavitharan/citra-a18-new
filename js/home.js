/* Home: dynamic greeting, sliders, counters, colour selection and newsletter. */
'use strict';
document.addEventListener('DOMContentLoaded', () => {
    const hour = new Date().getHours();
    document.getElementById('greeting').textContent = hour < 12 ? 'GOOD MORNING' : hour < 17 ? 'GOOD AFTERNOON' : 'GOOD EVENING';
    const finishes = { citrus: 'Citrus glaze', sand: 'Soft sand', peach: 'Peach clay' };
    document.querySelectorAll('[data-finish]').forEach(btn => btn.addEventListener('click', () => {
        document.querySelectorAll('[data-finish]').forEach(b => b.classList.toggle('selected', b === btn));
        document.getElementById('finish-label').textContent = `${finishes[btn.dataset.finish]} · 3 finishes`;
        document.getElementById('hero-image').dataset.finish = btn.dataset.finish;
    }));
    // IntersectionObserver starts counter animations only when visible.
    const counterObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target, target = Number(el.dataset.count), start = performance.now();
        function frame(now) {
            const t = Math.min((now - start) / 1100, 1), e = 1 - Math.pow(1 - t, 3);
            el.textContent = target === 12000 ? `${(target * e / 1000).toFixed(e === 1 ? 0 : 1)}k+` : Math.floor(target * e);
            if (t < 1) requestAnimationFrame(frame);
        } requestAnimationFrame(frame);
        counterObserver.unobserve(el);
    }), { threshold: .4 });
    document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));
    const testimonials = [['“Beautifully wrapped, and the dried orange peel in the box smelled amazing. A gift that felt like a hug.”', '— NIMAL P., GALLE'], ['“A little piece of sunshine for our dining room. The ceramic finish is absolutely lovely.”', '— AMARA L., COLOMBO'], ['“Thoughtfully made and delivered with so much care. I will definitely be back.”', '— ISHANI R., KANDY'], ['“The perfect gift for someone who loves warm, calm spaces.”', '— LEO M., JAFFNA']];
    let currentTestimonial = 0;
    const dots = document.getElementById('testimonial-dots');
    testimonials.forEach((_, i) => {
        const b = document.createElement('button');
        b.ariaLabel = `Show testimonial ${i + 1}`;
        b.addEventListener('click', () => showTestimonial(i));
        dots.append(b);
    });
    function showTestimonial(n) {
        currentTestimonial = (n + testimonials.length) % testimonials.length;
        document.getElementById('testimonial-text').textContent = testimonials[currentTestimonial][0];
        document.getElementById('testimonial-author').textContent = testimonials[currentTestimonial][1];
        [...dots.children].forEach((b, i) => b.classList.toggle('active', i === currentTestimonial));
    } document.getElementById('testimonial-prev').addEventListener('click', () => showTestimonial(currentTestimonial - 1));
    document.getElementById('testimonial-next').addEventListener('click', () => showTestimonial(currentTestimonial + 1));
    showTestimonial(0);
    let paused = false;
    document.querySelector('.testimonial').addEventListener('mouseenter', () => paused = true);
    document.querySelector('.testimonial').addEventListener('mouseleave', () => paused = false);
    setInterval(() => {
        if (!paused && !document.hidden) showTestimonial(currentTestimonial + 1);
    }, 4700);
    const collections = [{ title: 'SMALL RITUALS', desc: 'Tableware, candles and trinket dishes for slow mornings.', symbols: ['◻', '◯', '▯'], labels: 'CUP　 DISH　 CANDLE', cat: 'tableware' }, { title: 'QUIET BOTANICALS', desc: 'Dried foliage and beautiful stems for gentle corners.', symbols: ['♧', '♧', '◌'], labels: 'OLIVE　 PAMPAS　 CITRUS', cat: 'botanicals' }, { title: 'GLOW & SCENT', desc: 'Golden hour scents to warm your favourite rooms.', symbols: ['▯', '◯', '▯'], labels: 'CANDLE　 TIN　 AMBER', cat: 'candles' }];
    let col = 0;
    const colDots = document.getElementById('collection-dots');
    collections.forEach((_, i) => {
        const btn = document.createElement('button');
        btn.ariaLabel = `Show collection ${i + 1}`;
        btn.addEventListener('click', () => showCollection(i));
        colDots.append(btn);
    });
    function showCollection(n) {
        col = n;
        const c = collections[n];
        document.querySelector('.rituals .kicker').textContent = c.title;
        document.getElementById('collection-description').textContent = c.desc;
        document.getElementById('collection-link').href = `shop.html?cat=${c.cat}`;
        document.getElementById('collection-images').innerHTML = c.symbols.map(v => `<span>${v}</span>`).join('');
        document.getElementById('collection-categories').textContent = c.labels;
        [...colDots.children].forEach((b, i) => b.classList.toggle('active', i === n));
    } showCollection(0);
    const oranges = [['VALENCIA', 'SWEET · MEDIUM', 'normal'], ['MANDARIN', 'SMALL · VERY SWEET', 'yellow'], ['LIME', 'FRESH · ZESTY', 'green']];
    let orangeIndex = 0;
    function showOrange(n) {
        orangeIndex = (n + oranges.length) % oranges.length;
        const [name, size, tone] = oranges[orangeIndex];
        document.getElementById('fresh-name').textContent = name;
        document.getElementById('fresh-size').textContent = size;
        document.getElementById('fresh-photo').dataset.tone = tone;
    } document.getElementById('fresh-prev').addEventListener('click', () => showOrange(orangeIndex - 1));
    document.getElementById('fresh-next').addEventListener('click', () => showOrange(orangeIndex + 1));
    document.querySelectorAll('[data-swatch]').forEach(btn => btn.addEventListener('click', () => {
        document.querySelectorAll('[data-swatch]').forEach(b => b.classList.toggle('selected', b === btn));
        const finish = btn.dataset.swatch;
        document.getElementById('pick-finish-name').textContent = finish.toUpperCase();
        const img = document.getElementById('pick-image');
        img.style.filter = { amber: 'none', peach: 'sepia(.2) saturate(.9)', chalk: 'grayscale(1) brightness(1.16)', sand: 'sepia(.5) saturate(.6)', orange: 'sepia(.5) saturate(1.7)' }[finish];
    }));
    document.getElementById('add-bowl').addEventListener('click', () => addToBag('citrus-fruit-bowl'));
    document.getElementById('add-amber').addEventListener('click', () => addToBag('amber-bud-vase'));
    document.getElementById('add-set').addEventListener('click', () => addToBag('morning-set'));
    document.getElementById('read-journal').addEventListener('click', event => {
        event.preventDefault();
        const currentlyHidden = document.querySelector('.extra-tip').classList.contains('hidden');
        document.querySelectorAll('.extra-tip').forEach(el => el.classList.toggle('hidden', !currentlyHidden));
        event.target.textContent = currentlyHidden ? 'SHOW LESS' : 'READ THE JOURNAL';
        document.getElementById('read-time').textContent = currentlyHidden ? '07 MIN' : '05 MIN';
    });
    document.getElementById('newsletter-form').addEventListener('submit', event => {
        event.preventDefault();
        const input = document.getElementById('newsletter-email'), email = input.value.trim().toLowerCase(), err = document.getElementById('newsletter-error'), success = document.getElementById('newsletter-success');
        err.textContent = '';
        success.textContent = '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            err.textContent = 'Please enter a valid email address.';
            input.classList.add('invalid');
            input.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 250 });
            return;
        } input.classList.remove('invalid');
        const emails = readSaved(STORAGE_KEYS.emails, []);
        if (emails.includes(email)) {
            err.textContent = 'You are already on the list!';
            return;
        } emails.push(email);
        save(STORAGE_KEYS.emails, emails);
        success.textContent = 'Welcome to the Citra Letter!';
        toast('Welcome! You are subscribed.');
        input.value = '';
    });
    const fadeObserver = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
            fadeObserver.unobserve(e.target);
        }
    }), { threshold: .05 });
    document.querySelectorAll('.fade-in').forEach(e => fadeObserver.observe(e));
});
