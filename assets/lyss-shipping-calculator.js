import { StandardEvents, ProductSelectEvent } from '@shopify/events';

class LyssShippingCalculator extends HTMLElement {
  connectedCallback() {
    this.form = this.querySelector('form');
    this.input = this.querySelector('input');
    this.status = this.querySelector('.lyss-shipping-calculator__status');
    this.ratesContainer = this.querySelector('.lyss-shipping-calculator__rates');
    this.button = this.querySelector('button');

    this.handleSubmit = this.handleSubmit.bind(this);
    this.handleInput = this.handleInput.bind(this);
    this.handleVariantSelect = this.handleVariantSelect.bind(this);

    this.form.addEventListener('submit', this.handleSubmit);
    this.input.addEventListener('input', this.handleInput);

    const section = this.closest('.shopify-section, dialog');
    section?.addEventListener(StandardEvents.productSelect, this.handleVariantSelect);
  }

  disconnectedCallback() {
    window.clearTimeout(this.autoCalculateTimer);
    this.form?.removeEventListener('submit', this.handleSubmit);
    this.input?.removeEventListener('input', this.handleInput);
    this.closest('.shopify-section, dialog')?.removeEventListener(StandardEvents.productSelect, this.handleVariantSelect);
  }

  handleInput() {
    const digits = this.input.value.replace(/\D/g, '').slice(0, 8);
    this.input.value = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;

    window.clearTimeout(this.autoCalculateTimer);
    this.ratesContainer.replaceChildren();

    if (digits.length === 8) {
      this.autoCalculateTimer = window.setTimeout(() => {
        this.handleSubmit({ preventDefault() {} });
      }, 500);
    } else {
      this.status.textContent = '';
    }
  }

  handleVariantSelect(event) {
    if (!(event.target instanceof Element) || event.target.closest('product-card')) return;

    event.promise
      ?.then(({ detail }) => {
        const variantId = detail?.resource?.id;
        if (variantId) {
          this.dataset.variantId = String(variantId);
          this.clearResults();
        }
      })
      .catch(() => {});
  }

  async handleSubmit(event) {
    event.preventDefault();

    const cep = this.input.value.replace(/\D/g, '');
    if (cep.length !== 8) {
      this.status.textContent = 'Informe um CEP válido com 8 dígitos.';
      this.ratesContainer.replaceChildren();
      this.input.focus();
      return;
    }

    const variantId = Number(this.dataset.variantId);
    if (!variantId) {
      this.status.textContent = 'Não foi possível identificar a variante do produto.';
      return;
    }

    this.setLoading(true);
    this.status.textContent = 'Calculando opções de entrega...';
    this.status.hidden = false;
    this.ratesContainer.replaceChildren();

    let originalQuantity = 0;

    try {
      const currentCart = await fetch('/cart.js', {
        headers: { Accept: 'application/json' },
      }).then((response) => response.json());

      const existingItem = currentCart.items.find((item) => Number(item.variant_id) === variantId);
      originalQuantity = existingItem?.quantity ?? 0;

      await fetch('/cart/add.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ id: variantId, quantity: 1 }),
      }).then(async (response) => {
        if (!response.ok) throw new Error(await response.text());
      });

      let province = '';
      try {
        const postalResponse = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        if (postalResponse.ok) {
          const postalData = await postalResponse.json();
          province = postalData.uf || '';
        }
      } catch (error) {
        console.warn('[lyss-shipping-calculator] Não foi possível consultar o UF pelo CEP:', error);
      }

      if (!province) province = this.getProvinceFromCep(cep);
      if (!province) throw new Error('Não foi possível identificar o estado do CEP.');

      const shippingAddress = {
        country: 'BR',
        province,
        province_code: province,
        zip: cep,
      };

      await fetch('/cart/prepare_shipping_rates.json', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ shipping_address: shippingAddress }),
      });

      let rates = [];
      for (let attempt = 0; attempt < 10 && rates.length === 0; attempt++) {
        await new Promise((resolve) => window.setTimeout(resolve, attempt === 0 ? 300 : 500));

        const query = new URLSearchParams({
          'shipping_address[country]': 'BR',
          'shipping_address[province]': province,
          'shipping_address[province_code]': province,
          'shipping_address[zip]': cep,
        });
        const shippingResponse = await fetch(`/cart/async_shipping_rates.json?${query}`, {
          headers: { Accept: 'application/json' },
        });

        if (!shippingResponse.ok) continue;

        const shippingData = await shippingResponse.json();
        rates =
          shippingData.shipping_rates ??
          shippingData.rates ??
          shippingData ?? [];

        if (!Array.isArray(rates)) rates = [];
      }

      this.renderRates(rates);
    } catch (error) {
      console.error('[lyss-shipping-calculator]', error);
      this.status.textContent = 'Não foi possível calcular o frete agora.';
      this.ratesContainer.replaceChildren();
    } finally {
      await this.restoreCartVariant(variantId, originalQuantity);
      this.setLoading(false);
    }
  }

  async restoreCartVariant(variantId, originalQuantity) {
    try {
      const cart = await fetch('/cart.js', {
        headers: { Accept: 'application/json' },
      }).then((response) => response.json());

      const item = cart.items.find((item) => Number(item.variant_id) === variantId);
      if (!item) return;

      await fetch('/cart/change.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ id: item.key, quantity: originalQuantity }),
      });
    } catch (error) {
      console.warn('[lyss-shipping-calculator] Não foi possível restaurar o carrinho:', error);
    }
  }

  renderRates(rates) {
    if (!rates.length) {
      this.status.textContent = 'Nenhuma opção de entrega encontrada para este CEP.';
      this.status.hidden = false;
      return;
    }

    this.status.textContent = '';
    this.status.hidden = true;
    const currency = this.dataset.currency || 'BRL';
    const formatter = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency,
    });

    const fragment = document.createDocumentFragment();

    rates.forEach((rate) => {
      const row = document.createElement('div');
      row.className = 'lyss-shipping-calculator__rate';

      const details = document.createElement('div');
      details.className = 'lyss-shipping-calculator__rate-details';

      const name = document.createElement('p');
      name.className = 'lyss-shipping-calculator__rate-name';
      name.textContent =
        rate.name ||
        rate.title ||
        rate.service_name ||
        rate.code ||
        '';

      details.append(name);

      const deadline = this.getDeliveryDeadline(rate);
      if (deadline) {
        const deadlineElement = document.createElement('p');
        deadlineElement.className = 'lyss-shipping-calculator__rate-deadline';
        deadlineElement.textContent = deadline;
        details.append(deadlineElement);
      }

      const price = document.createElement('p');
      price.className = 'lyss-shipping-calculator__rate-price';
      const rawPrice = Number(rate.price);
      const priceInCurrency =
        rawPrice === 0
          ? 0
          : rawPrice >= 100 && !String(rate.price).includes('.')
            ? rawPrice / 100
            : rawPrice;
      price.textContent = priceInCurrency === 0 ? 'Grátis' : formatter.format(priceInCurrency);

      row.append(details, price);
      fragment.append(row);
    });

    this.ratesContainer.replaceChildren(fragment);
  }

  getDeliveryDeadline(rate) {
    if (Array.isArray(rate.delivery_days) && rate.delivery_days.length) {
      const minimum = Number(rate.delivery_days[0]);
      const maximum = Number(rate.delivery_days[rate.delivery_days.length - 1]);
      if (Number.isFinite(minimum) && Number.isFinite(maximum)) {
        return minimum === maximum
          ? `${minimum} dias úteis`
          : `${minimum} a ${maximum} dias úteis`;
      }
    }

    const minimum = rate.delivery_min ?? rate.min_delivery_days ?? rate.delivery_days_min;
    const maximum = rate.delivery_max ?? rate.max_delivery_days ?? rate.delivery_days_max;

    if (minimum != null || maximum != null) {
      const min = Number(minimum);
      const max = Number(maximum);
      if (Number.isFinite(min) && Number.isFinite(max)) {
        return `${min} a ${max} dias úteis`;
      }
      if (Number.isFinite(min)) return `${min} dias úteis`;
      if (Number.isFinite(max)) return `${max} dias úteis`;
    }

    if (rate.delivery_days != null) {
      const days = String(rate.delivery_days);
      return days.includes('dia') ? days : `${days} dias úteis`;
    }

    if (rate.delivery_schedule) return String(rate.delivery_schedule);
    if (rate.delivery_date) return String(rate.delivery_date);
    return '';
  }

  clearResults() {
    this.status.textContent = '';
    this.status.hidden = false;
    this.ratesContainer.replaceChildren();
  }

  getProvinceFromCep(cep) {
    const prefix = Number(cep.slice(0, 5));

    if (prefix >= 100000 && prefix <= 199999) return 'SP';
    if (prefix >= 200000 && prefix <= 289999) return 'RJ';
    if (prefix >= 290000 && prefix <= 299999) return 'ES';
    if (prefix >= 300000 && prefix <= 399999) return 'MG';
    if (prefix >= 400000 && prefix <= 489999) return 'BA';
    if (prefix >= 490000 && prefix <= 499999) return 'SE';
    if (prefix >= 500000 && prefix <= 569999) return 'PE';
    if (prefix >= 570000 && prefix <= 579999) return 'AL';
    if (prefix >= 580000 && prefix <= 589999) return 'PB';
    if (prefix >= 590000 && prefix <= 599999) return 'RN';
    if (prefix >= 600000 && prefix <= 639999) return 'CE';
    if (prefix >= 640000 && prefix <= 649999) return 'PI';
    if (prefix >= 650000 && prefix <= 659999) return 'MA';
    if (prefix >= 660000 && prefix <= 688999) return 'PA';
    if (prefix >= 689000 && prefix <= 689999) return 'AP';
    if (prefix >= 690000 && prefix <= 692999) return 'AM';
    if (prefix >= 693000 && prefix <= 693999) return 'RR';
    if (prefix >= 694000 && prefix <= 698999) return 'AM';
    if (prefix >= 699000 && prefix <= 699999) return 'AC';
    if (prefix >= 700000 && prefix <= 709999) return 'DF';
    if (prefix >= 720000 && prefix <= 729999) return 'DF';
    if (prefix >= 730000 && prefix <= 736999) return 'DF';
    if (prefix >= 740000 && prefix <= 767999) return 'GO';
    if (prefix >= 770000 && prefix <= 779999) return 'TO';
    if (prefix >= 780000 && prefix <= 788999) return 'MT';
    if (prefix >= 789000 && prefix <= 789999) return 'RO';
    if (prefix >= 790000 && prefix <= 799999) return 'MS';
    if (prefix >= 800000 && prefix <= 879999) return 'PR';
    if (prefix >= 880000 && prefix <= 899999) return 'SC';
    if (prefix >= 900000 && prefix <= 999999) return 'RS';
    return '';
  }

  setLoading(isLoading) {
    this.button.disabled = isLoading;
    this.input.disabled = isLoading;
  }
}

if (!customElements.get('lyss-shipping-calculator')) {
  customElements.define('lyss-shipping-calculator', LyssShippingCalculator);
}
