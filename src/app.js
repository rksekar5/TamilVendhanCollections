'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const labels = { christmas: 'Christmas collection', devotional: 'Devotional collection', essentials: 'Everyday cotton' };
let catalogue;
let activeFilter = 'all';
let visibleCount = 12;
let selectedProduct;
let handlingHistory = false;
const initialTitle = document.title;
const isDesignPage = /^\/design\/[A-Za-z0-9-]+\/$/.test(location.pathname);
const sheetTitle = product => catalogue.sheets.find(sheet => sheet.id === product.sheet)?.title || labels[product.category];
const designURL = product => new URL(`/design/${product.id}/`, location.origin).href;
const canonicalProduct = product => product?.duplicateOf ? catalogue.products.find(item => item.id === product.duplicateOf) : product;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function cropImage(product, eager = false) {
  const frame = node('div', 'product-crop');
  const image = node('img');
  image.src = '/' + product.image;
  image.alt = product.name;
  image.loading = eager ? 'eager' : 'lazy';
  image.decoding = 'async';
  if (product.crop) {
    const [x, y, width, height] = product.crop;
    frame.style.aspectRatio = `${width} / ${height}`;
    image.style.width = `${product.imageWidth / width * 100}%`;
    image.style.left = `${-x / width * 100}%`;
    image.style.top = `${-y / height * 100}%`;
    image.width = product.imageWidth;
    image.height = product.imageHeight;
  } else {
    frame.style.aspectRatio = '1 / 1';
    image.style.cssText = 'width:100%;height:100%;object-fit:contain;inset:0';
  }
  frame.append(image);
  return frame;
}

function whatsappURL(message) {
  return `https://wa.me/${catalogue.business.whatsapp}?text=${encodeURIComponent(message)}`;
}

function openWhatsApp(message) {
  const link = node('a');
  link.href = whatsappURL(message);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.append(link);
  link.click();
  link.remove();
}

function setFilter(filter) {
  activeFilter = filter;
  visibleCount = 12;
  $$('.filter').forEach(button => {
    const active = button.dataset.filter === filter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  renderProducts();
}

function colourHex(name) {
  return catalogue.colours.find(colour => colour[0] === name)?.[1] || '#bc8b92';
}

function productCard(product) {
  const article = node('article', 'product-card');
  const imageButton = node('button', 'product-image-button');
  imageButton.type = 'button';
  imageButton.setAttribute('aria-label', `View ${product.name}, reference ${product.id}`);
  imageButton.append(cropImage(product));
  imageButton.append(node('span', 'product-tag', product.personalisable ? 'Personalisable' : product.category === 'essentials' ? '100% cotton' : product.category === 'devotional' ? 'Devotional' : 'Festive edit'));
  const plus = node('span', 'view-label', '+');
  plus.setAttribute('aria-hidden', 'true');
  imageButton.append(plus);
  imageButton.addEventListener('click', () => showProduct(product));
  const info = node('div', 'product-info');
  const meta = node('div', 'product-meta');
  meta.append(node('span', '', 'Kids’ cotton T-shirt'), node('span', '', product.id));
  const heading = node('h3');
  const nameButton = node('a', '', product.name);
  nameButton.href = designURL(product);
  nameButton.addEventListener('click', event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); showProduct(product); } });
  heading.append(nameButton);
  const bottom = node('div', 'product-bottom');
  const swatches = node('div', 'mini-swatches');
  swatches.setAttribute('aria-label', `Enquire about ${product.colours.length} colour options`);
  product.colours.slice(0, 4).forEach(colour => {
    const swatch = node('i');
    swatch.style.background = colourHex(colour);
    swatch.title = colour;
    swatch.setAttribute('aria-hidden', 'true');
    swatches.append(swatch);
  });
  if (product.colours.length > 4) swatches.append(node('small', '', `+${product.colours.length - 4}`));
  const enquiry = node('button', 'text-link', 'Enquire');
  enquiry.setAttribute('aria-label', `Enquire about ${product.name}`);
  enquiry.addEventListener('click', () => showProduct(product));
  bottom.append(swatches, enquiry);
  info.append(meta, heading, node('p', 'price card-price', priceText(product.category)), bottom);
  article.append(imageButton, info);
  return article;
}

function renderProducts() {
  const query = $('#search').value.trim().toLocaleLowerCase();
  const products = catalogue.products.filter(product => product.active !== false &&
    (activeFilter === 'all' || product.category === activeFilter || (activeFilter === 'personalisable' && product.personalisable)) &&
    `${product.name} ${product.id} ${labels[product.category]} ${product.colours.join(' ')} ${(product.tags || []).join(' ')}`.toLocaleLowerCase().includes(query));
  const grid = $('#product-grid');
  grid.replaceChildren(...products.slice(0, visibleCount).map(productCard));
  $('#result-count').textContent = `Showing ${Math.min(products.length, visibleCount)} of ${products.length} ${activeFilter === 'essentials' ? 'colours' : 'styles'}`;
  $('#load-more').hidden = products.length <= visibleCount;
  if (products.length === 0) {
    const empty = node('div', 'empty-state');
    empty.append(node('h3', '', 'No little favourites found just yet.'), node('p', '', 'Try another design, colour or collection.'));
    const reset = node('button', 'button button-outline', 'Reset filters');
    reset.addEventListener('click', () => { $('#search').value = ''; setFilter('all'); });
    empty.append(reset);
    grid.append(empty);
  }
}

function options(select, choices, placeholder) {
  select.replaceChildren();
  const first = node('option', '', placeholder);
  first.value = 'Please advise';
  select.append(first);
  choices.forEach(choice => {
    const option = node('option', '', typeof choice === 'string' ? choice : choice.label);
    option.value = typeof choice === 'string' ? choice : choice.value;
    select.append(option);
  });
}

function priceText(category) {
  const price = catalogue.pricing[category];
  return price ? `From ₹${Number(price.from).toLocaleString('en-IN')}` : 'Price on enquiry';
}

function showProduct(product, updateURL = true) {
  product = canonicalProduct(product);
  selectedProduct = product;
  $('#product-form').reset();
  $('#product-title').textContent = product.name;
  $('#detail-category').textContent = labels[product.category];
  $('#detail-id').textContent = `Reference ${product.id} · ${sheetTitle(product)} · Design ${String(product.designNumber).padStart(2, '0')}`;
  $('#detail-price').textContent = priceText(product.category) + (catalogue.pricing[product.category] ? ' · catalogue starting price; final quote confirmed before ordering' : ' · confirm the full amount before payment');
  $('#preview-note').textContent = product.previewType === 'artwork' ? 'Artwork preview only. This is not a finished T-shirt photo; confirm print background and placement on your chosen colour.' : 'Catalogue preview. Request a current product photo to check the colour and print.';
  $('#detail-image').replaceChildren(cropImage(product, true));
  $('#detail-source').href = '/' + product.image;
  options($('#product-colour'), product.colours, 'Help me choose');
  if (product.colours.length === 1) $('#product-colour').value = product.colours[0];
  options($('#product-age'), product.sizes || product.ages, 'Help me choose');
  $('#product-size-note').textContent = product.category === 'essentials' ? 'Size number + approximate age. Chest means flat width, armpit to armpit. See the size guide for measurements.' : 'These are the catalogue’s age bands, not garment measurements. If your child falls between bands, choose “Help me choose” and add their measurements below.';
  $('#child-name-label').hidden = !product.personalisable;
  $('#child-name').disabled = !product.personalisable;
  $('#design-permalink').href = designURL(product);
  $('#share-status').textContent = '';
  $('#share-fallback').hidden = true;
  if (updateURL) history.pushState({ design: product.id }, '', `/?design=${encodeURIComponent(product.id)}`);
  document.title = `${product.name} (${product.id}) | Tamil Vendhan Collections`;
  if (isDesignPage) {
    // A permalink must render a page, not reopen the catalogue modal.
    const dialog = $('#product-dialog');
    if (dialog.tagName === 'DIALOG') {
      const page = node('section', 'design-page-content');
      page.id = 'product-dialog';
      page.setAttribute('aria-labelledby', 'product-title');
      const back = node('a', 'text-link design-back', 'Back to collection');
      back.href = '/#collections';
      $('.dialog-close', dialog).remove();
      $('#design-permalink').remove();
      const heading = node('h1', '', product.name);
      heading.id = 'product-title';
      $('#product-title').replaceWith(heading);
      page.append(back, ...dialog.childNodes);
      dialog.replaceWith(page);
      document.body.classList.add('design-page');
      page.setAttribute('role', 'main');
    }
  } else if (!$('#product-dialog').open) $('#product-dialog').showModal();
  $('#product-dialog .product-dialog-inner').scrollTop = 0;
}

function openDesignFromURL() {
  const pathMatch = location.pathname.match(/^\/design\/([A-Za-z0-9-]+)\/?$/);
  const id = new URLSearchParams(location.search).get('design') || pathMatch?.[1];
  handlingHistory = true;
  if ($('#product-dialog').open) $('#product-dialog').close();
  handlingHistory = false;
  if (id) {
    const product = catalogue.products.find(item => item.id.toUpperCase() === id.toUpperCase());
    if (product) showProduct(product, false);
    else $('#result-count').textContent = 'That design was not found. Browse the current collection below.';
  } else document.title = initialTitle;
}

async function shareDesign() {
  const url = designURL(selectedProduct);
  const data = {title: `${selectedProduct.name} · ${selectedProduct.id}`, text: 'Tamil Vendhan Collections', url};
  if (navigator.share) {
    try { await navigator.share(data); return; }
    catch (error) { if (error.name === 'AbortError') return; }
  }
  try {
    if (!navigator.clipboard) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(url);
    $('#share-status').textContent = 'Design link copied. Paste it into WhatsApp or another app.';
  } catch {
    $('#share-url').value = url;
    $('#share-fallback').hidden = false;
    $('#share-url').focus();
    $('#share-url').select();
    $('#share-status').textContent = 'Copy the design link below.';
  }
}

function renderBusinessInfo() {
  const summary = $('#collection-prices');
  Object.keys(labels).forEach(category => {
    const item = node('div');
    item.append(node('strong', '', labels[category]), node('span', '', priceText(category)));
    summary.append(item);
  });
  const facts = $('#business-facts');
  const business = catalogue.business;
  if (business.about) $('#about-copy').textContent = business.about;
  const entries = [['Location',business.location],['Payment',business.paymentMethods?.join(', ')],['Dispatch',business.dispatchTime],['Exchanges',business.exchangePolicy],['Print method',business.printMethod],['Care',business.careInstructions]];
  entries.filter(([,value]) => value).forEach(([label,value]) => { facts.append(node('dt','',label),node('dd','',value)); });
  if (business.instagram && /^https:\/\/(www\.)?instagram\.com\//.test(business.instagram)) {
    const link = node('a', 'text-link', 'Instagram');link.href=business.instagram;link.target='_blank';link.rel='noopener noreferrer';facts.after(link);
  }
  if (business.christmasCutoff) $('#seasonal-note').textContent = `Christmas order cut-off: ${business.christmasCutoff}. Confirm delivery availability for your destination before payment.`;
  const tiers = catalogue.pricing.bulkTiers;
  if (tiers.length) {
    const table = node('table');
    const caption = node('caption','','Bulk price guide');table.append(caption);
    const head=node('tr');['Collection','Quantity','Per tee'].forEach(label=>head.append(node('th','',label)));table.append(head);
    tiers.forEach(tier=>{const row=node('tr');[labels[tier.category] || tier.category,tier.quantity,`₹${tier.price}`].forEach(value=>row.append(node('td','',value)));table.append(row);});
    $('#bulk-prices').append(table);
  }
}

function showInfo(title, eyebrow, children) {
  $('#info-title').textContent = title;
  $('#info-eyebrow').textContent = eyebrow;
  $('#info-body').replaceChildren(...children);
  $('#info-dialog').showModal();
}

function productMessage(product, values) {
    const lines = [
      `Hello ${catalogue.business.name}! I’d like to enquire about:`,
      `Design: ${product.name}`,
      `Reference: ${product.id}`,
      `Catalogue: ${sheetTitle(product)} / design ${product.designNumber}`,
      `Colour: ${values.get('colour') === 'Please advise' ? 'Please advise on colour' : values.get('colour')}`,
      `Size / age: ${values.get('age') === 'Please advise' ? 'Please advise on size' : values.get('age')}`,
      `Quantity: ${values.get('quantity')}`,
    ];
    if (product.personalisable && values.get('childName')?.trim()) lines.push(`Child’s name: ${values.get('childName').trim()}`);
    lines.push(`Design link: ${designURL(product)}`);
    if (values.get('notes').trim()) lines.push(`Notes: ${values.get('notes').trim()}`);
    lines.push('Please confirm availability, sizing, price and delivery options.');
    return lines.join('\n');
}

function initEvents() {
  $('#share-design').addEventListener('click', shareDesign);
  window.addEventListener('popstate', openDesignFromURL);
  $('#product-dialog').addEventListener('close', () => {
    if (!handlingHistory && !$('#product-dialog').open) {
      history.replaceState(null, '', '/#collections');
      document.title = 'Tamil Vendhan Collections | Kids’ Cotton T-Shirts';
    }
  });
  $$('.filter').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
  $$('[data-filter-link]').forEach(link => link.addEventListener('click', () => {
    $('#search').value = '';
    setFilter(link.dataset.filterLink);
  }));
  $('#search').addEventListener('input', () => { visibleCount = 12; renderProducts(); });
  $('#load-more').addEventListener('click', () => {
    const firstNew = visibleCount;
    visibleCount += 12;
    renderProducts();
    $$('.product-image-button')[firstNew]?.focus({ preventScroll: true });
  });
  const toggle = $('.menu-toggle');
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    toggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
    $('#mobile-nav').hidden = expanded;
  });
  $$('#mobile-nav a').forEach(link => link.addEventListener('click', () => {
    $('#mobile-nav').hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  }));
  $$('dialog').forEach(dialog => {
    $('.dialog-close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    } });
  });
  $('#product-form').addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    openWhatsApp(productMessage(selectedProduct, values));
  });
  $('#trade-form').addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const lines = [`Hello ${catalogue.business.name}! I have a bulk / overseas enquiry.`,
      `Name / business: ${values.get('buyer').trim()}`,
      `Destination: ${values.get('country').trim()}`,
      `Approximate quantity: ${values.get('quantity')}`];
    if (values.get('requirements').trim()) lines.push(`Requirements: ${values.get('requirements').trim()}`);
    lines.push('Please share available options, minimum quantities, pricing and delivery details.');
    openWhatsApp(lines.join('\n'));
  });
  $('#catalogue-open').addEventListener('click', () => {
    const intro = node('p', '', 'Explore the original collection sheets. Each image opens separately so you can save it or discuss a design with us.');
    const grid = node('div', 'catalogue-list');
    catalogue.sheets.forEach(sheet => {
      const link = node('a');
      link.href = '/' + sheet.image;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const image = node('img');
      image.src = '/' + sheet.image;
      image.alt = sheet.title;
      image.loading = 'lazy';
      link.append(image, node('span', '', sheet.title));
      grid.append(link);
    });
    showInfo('The collection, at a glance.', 'ORIGINAL CATALOGUES', [intro, grid]);
  });
  $('#size-open').addEventListener('click', () => {
    const intro = node('p', '', catalogue.sizeCharts.essentials.measurementNote);
    const table = node('table');
    table.append(node('caption', '', 'Everyday cotton · sizes 20–34'));
    const head = node('thead'); const header = node('tr');
    ['Size', 'Approx. age', 'Flat chest width (in)', 'Length (in)'].forEach(text => { const th = node('th', '', text); th.scope = 'col'; header.append(th); });
    head.append(header); table.append(head);
    const body = node('tbody');
    catalogue.sizeCharts.essentials.rows.forEach(row => { const tr = node('tr'); row.forEach(value => tr.append(node('td', '', value))); body.append(tr); });
    table.append(body);
    const note = node('p', '', 'This measurement chart is for Everyday cotton. Christmas catalogue size labels differ, so use the listed ages and confirm the size number and measurements before ordering. Do not apply this chart to devotional tees.');
    const devotional = node('p', '', 'Devotional catalogue ages: 1–2, 3–4, 5–6, 7–8 and 9–10 years. Garment measurements are not supplied in that catalogue. If your child is between age bands, send the measurements of a well-fitting tee.');
    const link = node('a', 'button button-outline', 'Get help choosing a size');
    link.href = whatsappURL('Hello! Could you confirm the size number, flat chest width and length for my chosen design?');
    link.target = '_blank'; link.rel = 'noopener noreferrer';
    showInfo('Find their comfortable fit.', 'SIZE GUIDE', [intro, table, note, devotional, link]);
  });
  $('#privacy-open').addEventListener('click', () => showInfo('Your enquiry, your choice.', 'PRIVACY', [
    node('p', '', 'The website does not submit enquiry forms to a website database. Your selections are used in your browser to prepare a WhatsApp message. You choose whether to send it.'),
    node('h3', '', 'When you use WhatsApp'),
    node('p', '', 'Opening an enquiry sends the prepared message text to WhatsApp in a link. WhatsApp handles that visit under its own privacy policy. Once you send a message, the business receives the information you share and uses it to respond to your enquiry.'),
    node('h3', '', 'Website services'),
    node('p', '', 'The hosting provider may process standard technical information such as IP addresses and access logs. Fonts are requested from Google Fonts, which receives the network information needed to serve them. This catalogue does not add advertising trackers or analytics scripts.'),
    node('h3', '', 'Contact'),
    node('p', '', `For questions about an enquiry or information you have shared, contact Tamil Vendhan Collections on WhatsApp at ${catalogue.business.displayPhone}.`)
  ]));
}

async function init() {
  try {
    const response = await fetch('/catalogue.json');
    if (!response.ok) throw new Error('Catalogue unavailable');
    catalogue = await response.json();
    if (!/^\d{7,15}$/.test(catalogue.business.whatsapp)) throw new Error('Invalid WhatsApp number');
    $$('[data-whatsapp]').forEach(link => { link.href = whatsappURL(link.dataset.whatsapp); });
    $$('[data-phone]').forEach(link => { link.textContent = catalogue.business.displayPhone; });
    $('#year').textContent = new Date().getFullYear();
    const get = id => catalogue.products.find(product => product.id === id);
    [['hero-main','X1-01'],['hero-back','X3-01'],['hero-front','X1-05']].forEach(([target, id]) => {
      const product = get(id); if (product) $(`#${target}`).append(cropImage(product, true));
    });
    ['E-01','E-04','E-08','E-05','E-10','E-11'].forEach(id => { const product = get(id); if (product) $('#fabric-tiles').append(cropImage(product)); });
    catalogue.colours.forEach(([name, colour]) => { const swatch = node('i'); swatch.style.background = colour; swatch.title = name; swatch.setAttribute('aria-label', name); $('#fabric-swatches').append(swatch); });
    $$('.filter[data-filter]:not([data-filter="all"])').forEach(button => {
      $('span', button).textContent = catalogue.products.filter(product => product.active !== false && (product.category === button.dataset.filter || (button.dataset.filter === 'personalisable' && product.personalisable))).length;
    });
    initEvents();
    renderBusinessInfo();
    renderProducts();
    $$('.static-product').forEach(element => { element.hidden = true; });
    openDesignFromURL();
  } catch (error) {
    $('#result-count').textContent = 'The catalogue could not load. Please refresh or contact us on WhatsApp.';
    const contact = node('a', 'button', 'Enquire on WhatsApp');
    contact.href = 'https://wa.me/919342095812'; contact.target = '_blank'; contact.rel = 'noopener noreferrer';
    $('#product-grid').replaceChildren(contact);
    console.error(error);
  }
}
init();
