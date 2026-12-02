document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('[data-apparel-product]');
  if (!form) return;
  const product = window.PicklemaniaProducts?.getById(form.dataset.apparelProduct);
  if (!product) return;
  const $ = (id) => document.getElementById(id);
  const colorSelect = $('apparel-color'), customColor = $('apparel-custom-color');
  const personalization = form.querySelector('[name="personalization"]');
  const nameInput = $('apparel-personalization-name'), flagInput = $('apparel-personalization-flags');
  const personalizationFields = $('apparel-personalization-fields');
  const priceNode = $('configured-price'), feedback = form.querySelector('[data-feedback]');
  const quantityInput = $('product-quantity');
  const money = cents => (cents / 100).toFixed(2).replace('.', ',') + '€';
  const personalized = () => personalization?.checked === true;
  const quantity = () => Math.min(100, Math.max(1, Math.floor(Number(quantityInput?.value || 1))));
  const isCustomColor = () => colorSelect?.value === '__custom__';
  const chosenColor = () => isCustomColor() ? customColor.value.trim() : (colorSelect?.value || '');
  function sync() {
    const custom = isCustomColor();
    $('apparel-custom-color-wrap')?.classList.toggle('hidden', !custom);
    customColor?.toggleAttribute('required', custom);
    if (!custom && customColor) customColor.value = '';
    const active = personalized();
    personalizationFields?.classList.toggle('hidden', !active);
    if (!active) { if (nameInput) nameInput.value = ''; if (flagInput) flagInput.value = ''; }
    if (priceNode) priceNode.textContent = money(product.price + (active ? product.personalizationPrice : 0));
  }
  function buildConfiguration() {
    const active = personalized(), color = chosenColor();
    return { color, customColor: isCustomColor() ? color : '', size: form.querySelector('[name="size"]:checked')?.value || '',
      personalized: active, personalizationName: active ? nameInput.value.trim() : '', flagCustom: active ? flagInput.value.trim() : '' };
  }
  function validate(c) {
    if (!c.color || c.color.length > 40) return 'Indica el color que deseas.';
    if (!product.colors.includes(c.color) && !c.customColor) return 'Selecciona un color disponible o indica otro color.';
    if (!product.sizes.includes(c.size)) return 'Selecciona una talla.';
    if (c.personalizationName.length > 24) return 'El nombre admite un máximo de 24 caracteres.';
    if (c.flagCustom.length > 60) return 'La bandera admite un máximo de 60 caracteres.';
    if (c.personalized && !c.personalizationName && !c.flagCustom) return 'Indica un nombre o una bandera para aplicar la personalización.';
    return '';
  }
  function summary(c) {
    const lines = ['Color: ' + c.color, 'Talla: ' + c.size];
    if (c.customColor) lines.push('Color personalizado: ' + c.customColor);
    if (c.personalized) { lines.push('Personalización: Sí (+5,00 € por prenda)'); if (c.personalizationName) lines.push('Nombre: ' + c.personalizationName); if (c.flagCustom) lines.push('Bandera personalizada: ' + c.flagCustom); }
    else lines.push('Personalización: No');
    return lines.join('\n');
  }
  function add() {
    const config = buildConfiguration(), error = validate(config);
    if (error) { feedback.textContent = error; feedback.classList.remove('opacity-0','text-green-700'); feedback.classList.add('text-red-700'); return false; }
    const cents = product.price + (config.personalized ? product.personalizationPrice : 0);
    const key = btoa(unescape(encodeURIComponent(JSON.stringify(config))));
    window.PicklemaniaCart?.addToCart({ ...product, cartKey: product.id + ':' + key, price: cents / 100, unitAmount: cents,
      displayPrice: money(cents), configuration: config, configurationSummary: summary(config), quantity: quantity() });
    feedback.textContent = 'Producto añadido al carrito'; feedback.classList.remove('opacity-0','text-red-700'); feedback.classList.add('text-green-700');
    window.setTimeout(() => feedback.classList.add('opacity-0'), 1800); return true;
  }
  colorSelect?.addEventListener('change', sync); personalization?.addEventListener('change', sync);
  form.querySelector('.add-to-cart-btn')?.addEventListener('click', add);
  form.querySelector('.buy-now-btn')?.addEventListener('click', () => { if (add()) window.location.href = window.PicklemaniaUrl?.cleanUrl('carrito') || 'carrito'; });
  sync();
});
