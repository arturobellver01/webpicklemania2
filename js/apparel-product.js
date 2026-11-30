document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('[data-apparel-product]');
  if (!form) return;
  const product = window.PicklemaniaProducts?.getById(form.dataset.apparelProduct);
  if (!product) return;

  const $ = (id) => document.getElementById(id);
  const colorSelect = $('apparel-color');
  const customColor = $('apparel-custom-color');
  const personalization = form.querySelector('[name="personalization"]');
  const nameInput = $('apparel-personalization-name');
  const flagsInput = $('apparel-personalization-flags');
  const personalizationFields = $('apparel-personalization-fields');
  const priceNode = $('configured-price');
  const feedback = form.querySelector('[data-feedback]');
  const quantityInput = $('product-quantity');
  const money = (cents) => (cents / 100).toFixed(2).replace('.', ',') + '€';
  const personalized = () => personalization?.checked === true;
  const quantity = () => Math.min(100, Math.max(1, Math.floor(Number(quantityInput?.value || 1))));
  const chosenColor = () => colorSelect?.value === '__custom__' ? customColor.value.trim() : (colorSelect?.value || '');
  const selectedFlags = () => Array.from(flagsInput?.selectedOptions || []).map(option => option.value);

  function sync() {
    const isCustom = colorSelect?.value === '__custom__';
    $('apparel-custom-color-wrap')?.classList.toggle('hidden', !isCustom);
    customColor?.toggleAttribute('required', isCustom);
    const active = personalized();
    personalizationFields?.classList.toggle('hidden', !active);
    nameInput?.toggleAttribute('required', active);
    flagsInput?.toggleAttribute('required', active);
    if (!active) {
      if (nameInput) nameInput.value = '';
      if (flagsInput) Array.from(flagsInput.options).forEach(option => option.selected = false);
    }
    if (priceNode) priceNode.textContent = money(product.price + (active ? product.personalizationPrice : 0));
  }

  function buildConfiguration() {
    const active = personalized();
    return {
      color: chosenColor(),
      size: form.querySelector('[name="size"]:checked')?.value || '',
      personalized: active,
      personalizationName: active ? nameInput.value.trim() : '',
      flags: active ? selectedFlags() : []
    };
  }

  function validate(config) {
    if (!config.color || config.color.length > 40) return 'Indica el color que deseas.';
    if (!product.sizes.includes(config.size)) return 'Selecciona una talla.';
    if (config.personalized && !config.personalizationName) return 'Escribe el nombre para la personalización.';
    if (config.personalized && config.personalizationName.length > 24) return 'El nombre admite un máximo de 24 caracteres.';
    if (config.personalized && !config.flags.length) return 'Selecciona al menos una bandera.';
    return '';
  }

  function summary(config) {
    const lines = ['Color solicitado: ' + config.color, 'Talla: ' + config.size];
    if (config.personalized) lines.push('Personalización: Sí (+5,00 € por prenda)', 'Nombre: ' + config.personalizationName, 'Bandera/s: ' + config.flags.join(', '));
    else lines.push('Personalización: No');
    return lines.join('\n');
  }

  function add() {
    const config = buildConfiguration();
    const error = validate(config);
    if (error) {
      feedback.textContent = error;
      feedback.classList.remove('opacity-0', 'text-green-700');
      feedback.classList.add('text-red-700');
      return false;
    }
    const cents = product.price + (config.personalized ? product.personalizationPrice : 0);
    const key = btoa(unescape(encodeURIComponent(JSON.stringify(config))));
    window.PicklemaniaCart?.addToCart({
      ...product, cartKey: product.id + ':' + key, price: cents / 100, unitAmount: cents,
      displayPrice: money(cents), configuration: config, configurationSummary: summary(config),
      quantity: quantity()
    });
    feedback.textContent = 'Producto añadido al carrito';
    feedback.classList.remove('opacity-0', 'text-red-700');
    feedback.classList.add('text-green-700');
    window.setTimeout(() => feedback.classList.add('opacity-0'), 1800);
    return true;
  }

  colorSelect?.addEventListener('change', sync);
  personalization?.addEventListener('change', sync);
  form.querySelector('.add-to-cart-btn')?.addEventListener('click', add);
  form.querySelector('.buy-now-btn')?.addEventListener('click', () => {
    if (add()) window.location.href = window.PicklemaniaUrl?.cleanUrl('carrito') || 'carrito';
  });
  sync();
});
