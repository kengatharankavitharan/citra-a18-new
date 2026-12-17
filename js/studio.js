/* Studio: live opening status, booking form validation and localStorage, FAQ accordion. */
'use strict';
document.addEventListener('DOMContentLoaded', () => {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], now = new Date(), hoursEl = document.getElementById('opening-days');
    dayNames.slice(1).concat(dayNames[0]).forEach(day => {
        const i = dayNames.indexOf(day), open = [0, 4, 5, 6].includes(i), today = now.getDay() === i;
        const row = document.createElement('div');
        row.className = `opening-day${today ? ' today' : ''}`;
        row.innerHTML = `<span>${day} ${today ? '<span class="today-tag">TODAY</span>' : ''}</span><span>${open ? '10am – 6pm' : 'Closed'}</span>`;
        hoursEl.append(row);
    });
    const isOpen = [0, 4, 5, 6].includes(now.getDay()) && now.getHours() >= 10 && now.getHours() < 18;
    const status = document.getElementById('opening-status');
    status.classList.toggle('open', isOpen);
    status.textContent = isOpen ? '● OPEN NOW' : '● CLOSED';
    let daysUntil = 0;
    for (let i = 0; i < 8; i++) {
        const d = (now.getDay() + i) % 7;
        if ([0, 4, 5, 6].includes(d) && (i > 0 || now.getHours() < 10)) {
            daysUntil = i;
            break;
        }
    } const nextText = daysUntil === 0 ? 'Opens today at 10am' : `Opens ${dayNames[(now.getDay() + daysUntil) % 7]} at 10am`;
    let msg = isOpen ? `Open now · ${18 - now.getHours() <= 1 ? 'closing soon' : 'closes at 6pm'}` : nextText;
    document.getElementById('opening-message').textContent = msg;
    const form = document.getElementById('booking-form');
    const fields = { name: document.getElementById('booking-name'), email: document.getElementById('booking-email'), phone: document.getElementById('booking-phone'), experience: document.getElementById('booking-experience'), guests: document.getElementById('booking-guests'), date: document.getElementById('booking-date'), time: document.getElementById('booking-time') };
    const prices = { visit: 0, pottery: 90, styling: 35 };
    const experiences = { visit: 'Studio Visit', pottery: 'Pottery for Two', styling: 'Styling Session' };
    function selectExperience(value, scroll = false) {
        fields.experience.value = value;
        fields.guests.value = value === 'pottery' ? '2' : '1';
        document.querySelectorAll('[data-experience]').forEach(btn => btn.classList.toggle('selected', btn.dataset.experience === value));
        calculateTotal();
        if (scroll) document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } document.querySelectorAll('[data-experience]').forEach(btn => btn.addEventListener('click', () => selectExperience(btn.dataset.experience, true)));
    fields.experience.addEventListener('change', () => selectExperience(fields.experience.value));
    fields.guests.addEventListener('input', calculateTotal);
    function calculateTotal() {
        const p = prices[fields.experience.value] || 0;
        const guests = Number(fields.guests.value) || 1;
        document.getElementById('booking-total').textContent = money(fields.experience.value === 'pottery' ? p : p * guests);
    }
    const dateInput = fields.date;
    function localDate(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    } dateInput.min = localDate(now);
    function refreshTimeSlots() {
        const old = fields.time.value;
        fields.time.innerHTML = '<option value="">Choose a time...</option>';
        const possible = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
        const today = localDate(new Date());
        possible.forEach(time => {
            const hour = Number(time.slice(0, 2));
            const duration = fields.experience.value === 'pottery' ? 2 : 1;
            const disabled = (dateInput.value === today && hour <= new Date().getHours()) || hour + duration > 18;
            const option = document.createElement('option');
            option.value = time;
            option.textContent = `${hour > 12 ? hour - 12 : hour}${hour >= 12 ? 'pm' : 'am'}`;
            option.disabled = disabled;
            fields.time.append(option);
        });
        if ([...fields.time.options].some(x => x.value === old && !x.disabled)) fields.time.value = old;
    }
    fields.date.addEventListener('change', refreshTimeSlots);
    fields.experience.addEventListener('change', refreshTimeSlots);
    document.getElementById('booking-notes').addEventListener('input', e => document.getElementById('notes-count').textContent = e.target.value.length);
    refreshTimeSlots();
    function fieldError(key, message) {
        const el = form.querySelector(`[data-error="${key}"]`);
        if (el) el.textContent = message;
        fields[key].classList.toggle('invalid', !!message);
    } function clearErrors() {
        Object.keys(fields).forEach(k => fieldError(k, ''));
    }
    function getBookings() {
        const data = readSaved(STORAGE_KEYS.bookings, []);
        return Array.isArray(data) ? data : [];
    }
    function dateTimeValid(date, time) {
        return new Date(`${date}T${time}:00`).getTime() > Date.now();
    }
    function validate() {
        clearErrors();
        let ok = true;
        const fail = (key, msg) => {
            fieldError(key, msg);
            ok = false;
        };
        const name = fields.name.value.trim(), email = fields.email.value.trim(), digits = fields.phone.value.replace(/\D/g, ''), experience = fields.experience.value, guests = Number(fields.guests.value), date = fields.date.value, time = fields.time.value;
        if (!/^[\p{L}][\p{L} .'-]*$/u.test(name) || [...name].filter(x => /\p{L}/u.test(x)).length < 2) fail('name', 'Name must contain at least 2 letters.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('email', 'That email address doesn’t look right.');
        if (fields.phone.value.trim() && (digits.length < 9 || digits.length > 15)) fail('phone', 'Phone should have 9–15 digits.');
        if (!(experience in prices)) fail('experience', 'Please choose an experience.');
        if (!Number.isInteger(guests) || guests < 1 || guests > 6) fail('guests', 'Please choose between 1 and 6 guests.');
        else if (experience === 'pottery' && guests !== 2) fail('guests', 'Pottery sessions are for exactly 2 people.');
        if (!date) fail('date', 'Please choose a date.');
        else {
            const d = new Date(`${date}T12:00:00`);
            if (!Number.isFinite(d.getTime()) || date < localDate(new Date())) fail('date', 'Please choose a future date.');
            else if (![0, 4, 5, 6].includes(d.getDay())) fail('date', 'We’re closed on Mon–Wed — choose Thu to Sun.');
            else if (getBookings().some(b => b.date === date)) fail('date', 'You already have a booking on this day.');
        } if (!time) fail('time', 'Please pick a time.');
        else if (date && !dateTimeValid(date, time)) fail('time', 'This time slot has already passed.');
        else if (fields.time.selectedOptions[0]?.disabled) fail('time', 'Please choose an available time.');
        return ok;
    }
    function renderBookings() {
        const entries = getBookings().sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
        document.getElementById('bookings-count').textContent = entries.length;
        const list = document.getElementById('bookings-list');
        list.innerHTML = entries.length ? entries.map(b => `<article class="booking-entry"><div class="flex"><p class="eyebrow">${escapeHtml(experiences[b.experience] || 'STUDIO BOOKING').toUpperCase()}</p><span class="price-tag">${money(b.total)}</span></div><h3>${new Date(`${b.date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase()}</h3><small>${escapeHtml(b.time)} · ${b.guests} guest${b.guests === 1 ? '' : 's'} · ${escapeHtml(b.name)}</small><button data-cancel="${b.id}">CANCEL BOOKING</button></article>`).join('') : '<div class="bookings-empty">No bookings yet.<br>Pick an experience to get started.</div>';
    }
    document.getElementById('bookings-list').addEventListener('click', event => {
        const btn = event.target.closest('[data-cancel]');
        if (!btn) return;
        const entry = getBookings().find(b => b.id === btn.dataset.cancel);
        if (!entry) return;
        if (!confirm(`Cancel your booking for ${entry.date}?`)) return;
        save(STORAGE_KEYS.bookings, getBookings().filter(b => b.id !== btn.dataset.cancel));
        renderBookings();
        toast('Booking cancelled');
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        if (!validate()) {
            toast('Please fix the highlighted fields');
            form.querySelector('.invalid')?.focus();
            return;
        } const experience = fields.experience.value, guests = Number(fields.guests.value);
        const booking = { id: `BK-${Date.now()}`, name: fields.name.value.trim(), email: fields.email.value.trim(), phone: fields.phone.value.trim(), experience, guests, date: fields.date.value, time: fields.time.value, notes: document.getElementById('booking-notes').value.trim(), total: (prices[experience] || 0) * (experience === 'pottery' ? 1 : guests) };
        const bookings = getBookings();
        bookings.push(booking);
        save(STORAGE_KEYS.bookings, bookings);
        renderBookings();
        toast(`See you on ${booking.date}, ${booking.name.split(' ')[0]}!`);
        form.reset();
        document.getElementById('notes-count').textContent = '0';
        calculateTotal();
        refreshTimeSlots();
        document.querySelectorAll('[data-experience]').forEach(b => b.classList.remove('selected'));
    });
    renderBookings();
    const faqs = [['DO I NEED TO BOOK A STUDIO VISIT?', 'Walk-ins are always welcome, but booking means we will have tea ready and a seconds shelf set aside for you.'], ['WHAT HAPPENS TO THE CUPS I MAKE?', 'We dry, glaze and fire your cups in our kiln. We will contact you when they are ready to collect or post.'], ['CAN I BRING CHILDREN?', 'Yes, children are welcome with an adult. Tell us in the booking notes so we can prepare.'], ['HOW DO I CANCEL OR CHANGE A BOOKING?', 'Use Cancel Booking next to your reservation, then book a new date and time.'], ['DO YOU SHIP INTERNATIONALLY?', 'Please contact our studio so we can confirm the destination, shipping cost and delivery estimate.']];
    const faqList = document.getElementById('faq-list');
    let openFaqs = new Set([0]);
    function renderFaq() {
        faqList.innerHTML = faqs.map(([q, a], i) => `<div class="faq-item"><button class="faq-question" data-faq="${i}" aria-expanded="${openFaqs.has(i)}">${q}<span>${openFaqs.has(i) ? '×' : '+'}</span></button><div class="faq-answer" ${openFaqs.has(i) ? '' : 'hidden'}>${a}</div></div>`).join('');
        document.getElementById('faq-toggle-all').textContent = openFaqs.size === faqs.length ? 'CLOSE ALL' : 'OPEN ALL';
    } faqList.addEventListener('click', event => {
        const b = event.target.closest('[data-faq]');
        if (!b) return;
        const i = Number(b.dataset.faq);
        openFaqs = openFaqs.has(i) ? new Set() : new Set([i]);
        renderFaq();
    });
    document.getElementById('faq-toggle-all').addEventListener('click', () => {
        openFaqs = openFaqs.size === faqs.length ? new Set() : new Set(faqs.map((_, i) => i));
        renderFaq();
    });
    renderFaq();
});
