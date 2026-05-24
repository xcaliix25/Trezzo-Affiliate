<template>
  <div class="tm-page">
    <div class="tm-bg-orbit"></div>
    <div class="tm-bg-grid"></div>

    <header class="tm-header">
      <div class="tm-header-inner">
        <div class="tm-logo" @click="goHome">
          <span class="tm-logo-badge">TM</span>
          <span class="tm-logo-text">Trezzo<span>Affiliate</span></span>
        </div>

        <nav class="tm-nav" aria-label="Affiliate navigace">
          <RouterLink to="/" class="tm-nav-link">🏠 Domů</RouterLink>
          <RouterLink to="/affiliate" class="tm-nav-link"
            >🤝 Affiliate</RouterLink
          >
          <RouterLink to="/affiliate/topup" class="tm-nav-link"
            >💳 Topup</RouterLink
          >
          <span class="tm-account-pill">Affiliate Social</span>
        </nav>
      </div>
    </header>

    <main class="tm-main">
      <aside class="tm-side tm-side-left">
        <section class="tm-card tm-aff-nav-card">
          <nav class="tm-aff-rail" aria-label="Affiliate sekce">
            <button
              type="button"
              class="tm-aff-rail-item is-active"
              @click="router.push({ name: 'AffiliateOffers' })"
            >
              <span class="tm-aff-rail-emoji">🏠</span>
              <span class="tm-aff-rail-label">Feed</span>
            </button>
            <button
              type="button"
              class="tm-aff-rail-item tm-aff-rail-item--create"
              @click="router.push({ name: 'AffiliateEditor' })"
            >
              <span class="tm-aff-rail-emoji">＋</span>
              <span class="tm-aff-rail-label">Vytvořit</span>
            </button>
            <button
              type="button"
              class="tm-aff-rail-item"
              @click="scrollToSection('.tm-affiliate-mini')"
            >
              <span class="tm-aff-rail-emoji">🔗</span>
              <span class="tm-aff-rail-label">Odkazy</span>
            </button>
            <button
              type="button"
              class="tm-aff-rail-item"
              @click="scrollToSection('.tm-affiliate-mini')"
            >
              <span class="tm-aff-rail-emoji">💸</span>
              <span class="tm-aff-rail-label">Provize</span>
            </button>
            <button
              type="button"
              class="tm-aff-rail-item"
              @click="router.push({ name: 'AffiliateOffers' })"
            >
              <span class="tm-aff-rail-emoji">🛍️</span>
              <span class="tm-aff-rail-label">Nabídky</span>
            </button>
            <button
              type="button"
              class="tm-aff-rail-item"
              @click="commercialSort = 'BEST_COMMISSION'"
            >
              <span class="tm-aff-rail-emoji">⭐</span>
              <span class="tm-aff-rail-label">Top</span>
            </button>
            <button
              type="button"
              class="tm-aff-rail-item"
              @click="router.push({ name: 'SocialProfilePreviewMe' })"
            >
              <span class="tm-aff-rail-emoji">👤</span>
              <span class="tm-aff-rail-label">Profil</span>
            </button>
          </nav>
        </section>
      </aside>

      <section class="tm-center">
        <section class="tm-card tm-affiliate-mini" v-if="summary">
          <div class="tm-affiliate-mini__left">
            <span class="tm-aff-mini-chip">🤝 Affiliate</span>
            <code class="tm-aff-mini-code">{{ summary.code }}</code>
            <button
              type="button"
              class="tm-btn tm-btn-ghost tm-btn-sm"
              @click="copyCode"
            >
              📋 Kód
            </button>
            <button
              type="button"
              class="tm-btn tm-btn-ghost tm-btn-sm"
              @click="copyReferralUrl"
            >
              🔗 Link
            </button>
          </div>
          <div class="tm-affiliate-mini__right">
            <span class="tm-inline-pill">{{ accountTypeLabel }}</span>
            <span class="tm-inline-pill">{{
              percent(commissionRateValue)
            }}</span>
          </div>
        </section>

        <section
          v-if="composerOpen"
          class="tm-composer-modal"
          @click.self="closeComposer"
        >
          <div class="tm-composer-modal__dialog">
            <section class="tm-card tm-composer-card tm-composer-card--modal">
              <div class="tm-composer-head tm-composer-head--social">
                <div class="tm-composer-avatar">🔥</div>

                <div class="tm-composer-meta">
                  <h2>Sdílej komerční nabídku</h2>
                  <p class="tm-muted">
                    Reálný commercial composer pro affiliate feed — externí
                    produkty, akce, dealy a dealer nabídky.
                  </p>
                </div>

                <button
                  type="button"
                  class="tm-composer-close"
                  @click="closeComposer"
                >
                  ✕
                </button>
              </div>

              <form
                class="tm-composer-body tm-commercial-form"
                @submit.prevent="publishCommercialComposer"
              >
                <div class="tm-commercial-grid">
                  <label class="tm-commercial-field tm-commercial-field--full">
                    <span class="tm-commercial-label">Cílová URL *</span>
                    <input
                      v-model.trim="commercialComposer.url"
                      type="url"
                      class="tm-commercial-input"
                      placeholder="https://shop.cz/produkt/akce"
                      autocomplete="off"
                    />
                  </label>

                  <label class="tm-commercial-field tm-commercial-field--full">
                    <span class="tm-commercial-label">Titulek nabídky *</span>
                    <input
                      v-model.trim="commercialComposer.title"
                      type="text"
                      class="tm-commercial-input"
                      placeholder="Např. PS5 Slim 1 TB v akci"
                      maxlength="140"
                    />
                  </label>

                  <label class="tm-commercial-field">
                    <span class="tm-commercial-label">Shop / brand</span>
                    <input
                      v-model.trim="commercialComposer.merchant"
                      type="text"
                      class="tm-commercial-input"
                      placeholder="Alza / Nike / Zetor dealer"
                      maxlength="80"
                    />
                  </label>

                  <label class="tm-commercial-field">
                    <span class="tm-commercial-label">Kategorie</span>
                    <select
                      v-model="commercialComposer.category"
                      class="tm-commercial-input tm-commercial-select"
                    >
                      <option value="AFFILIATE_SOCIAL_MANUAL">
                        Komerční nabídka
                      </option>
                      <option value="AFFILIATE_SOCIAL_ORDER">
                        Produkt / objednávka
                      </option>
                      <option value="AFFILIATE_SOCIAL_CLICK">
                        Klik content
                      </option>
                      <option value="FLASH_DEAL">Flash deal</option>
                      <option value="DEALER_OFFER">Dealer nabídka</option>
                    </select>
                  </label>

                  <label class="tm-commercial-field tm-commercial-field--full">
                    <span class="tm-commercial-label">Obrázek URL</span>
                    <input
                      v-model.trim="commercialComposer.imageUrl"
                      type="url"
                      class="tm-commercial-input"
                      placeholder="https://..."
                      autocomplete="off"
                    />
                  </label>

                  <label class="tm-commercial-field tm-commercial-field--full">
                    <span class="tm-commercial-label">Popis</span>
                    <textarea
                      v-model.trim="commercialComposer.description"
                      class="tm-commercial-input tm-commercial-textarea"
                      rows="4"
                      maxlength="480"
                      placeholder="Proč je nabídka zajímavá, pro koho je vhodná, jaká je akce, sleva nebo benefit…"
                    ></textarea>
                  </label>

                  <label class="tm-commercial-field">
                    <span class="tm-commercial-label">Původní cena</span>
                    <input
                      v-model.trim="commercialComposer.priceWas"
                      type="number"
                      min="0"
                      step="0.01"
                      class="tm-commercial-input"
                      placeholder="24999"
                    />
                  </label>

                  <label class="tm-commercial-field">
                    <span class="tm-commercial-label"
                      >Akční cena / cena teď</span
                    >
                    <input
                      v-model.trim="commercialComposer.priceNow"
                      type="number"
                      min="0"
                      step="0.01"
                      class="tm-commercial-input"
                      placeholder="21999"
                    />
                  </label>

                  <label class="tm-commercial-field">
                    <span class="tm-commercial-label">Provize %</span>
                    <input
                      v-model.trim="commercialComposer.commissionRate"
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      class="tm-commercial-input"
                      placeholder="8"
                    />
                  </label>

                  <label class="tm-commercial-field">
                    <span class="tm-commercial-label">Zdroj / disclosure</span>
                    <input
                      v-model.trim="commercialComposer.disclosureLabel"
                      type="text"
                      class="tm-commercial-input"
                      placeholder="Affiliate / Partner / Sponsored"
                      maxlength="32"
                    />
                  </label>
                </div>

                <div class="tm-composer-tools">
                  <span class="tm-chip">🛍️ Produkt</span>
                  <span class="tm-chip">🔥 Akce</span>
                  <span class="tm-chip">🏷️ Sleva</span>
                  <span class="tm-chip">🌐 Zdroj</span>
                </div>

                <p
                  v-if="commercialComposerError"
                  class="tm-commercial-state tm-commercial-state--error"
                >
                  {{ commercialComposerError }}
                </p>

                <p
                  v-if="commercialComposerSuccess"
                  class="tm-commercial-state tm-commercial-state--success"
                >
                  {{ commercialComposerSuccess }}
                </p>

                <div class="tm-commercial-actions">
                  <button
                    type="button"
                    class="tm-btn tm-btn-ghost tm-btn-sm"
                    @click="resetCommercialComposer"
                    :disabled="commercialComposerSubmitting"
                  >
                    Vyčistit
                  </button>

                  <button
                    type="submit"
                    class="tm-btn tm-btn-sm tm-commercial-submit"
                    :disabled="commercialComposerSubmitting"
                  >
                    <span v-if="commercialComposerSubmitting"
                      >⏳ Publikuji…</span
                    >
                    <span v-else>🚀 Publikovat do feedu</span>
                  </button>
                </div>

                <section
                  class="tm-commercial-preview"
                  v-if="commercialComposerPreview"
                >
                  <div class="tm-commercial-preview__head">
                    <strong>Live preview</strong>
                    <span>Takto se nabídka propíše do commercial feedu</span>
                  </div>

                  <article class="tm-post tm-post--social tm-post--commercial">
                    <div class="tm-post__head">
                      <div class="tm-post__avatar tm-post__avatar--social">
                        {{ commercialComposerPreview.feedIcon }}
                      </div>

                      <div class="tm-post__meta tm-post__meta--social">
                        <strong class="tm-post__authorLine">
                          {{ commercialComposerPreview.commercialSource }}
                        </strong>
                        <span class="tm-post__subLine">
                          {{ commercialComposerPreview.commercialLabel }} •
                          Preview
                        </span>
                      </div>

                      <div class="tm-post__headBadges">
                        <span class="tm-post__disclosure">
                          {{ commercialComposerPreview.disclosureLabel }}
                        </span>
                        <span class="tm-tag tm-tag-click">
                          {{ commercialComposerPreview.commercialStatus }}
                        </span>
                      </div>
                    </div>

                    <div
                      class="tm-post__media"
                      :class="{
                        'tm-post__media--empty':
                          !commercialComposerPreview.mediaUrl,
                      }"
                    >
                      <img
                        v-if="commercialComposerPreview.mediaUrl"
                        :src="commercialComposerPreview.mediaUrl"
                        :alt="
                          commercialComposerPreview.title ||
                          commercialComposerPreview.commercialSource
                        "
                        class="tm-post__mediaImg"
                      />
                      <div v-else class="tm-post__mediaFallback">
                        <span class="tm-post__mediaFallbackIcon">🛍️</span>
                        <strong>
                          {{
                            commercialComposerPreview.title ||
                            commercialComposerPreview.commercialSource
                          }}
                        </strong>

                        <span>{{
                          commercialComposerPreview.merchantDomain
                        }}</span>
                      </div>

                      <div class="tm-post__mediaBadges">
                        <span
                          v-if="commercialComposerPreview.discountLabel"
                          class="tm-post__mediaBadge tm-post__mediaBadge--hot"
                        >
                          {{ commercialComposerPreview.discountLabel }}
                        </span>
                        <span
                          v-if="commercialComposerPreview.priceNowLabel"
                          class="tm-post__mediaBadge"
                        >
                          {{ commercialComposerPreview.priceNowLabel }}
                        </span>
                      </div>
                    </div>

                    <div class="tm-post__body tm-post__body--social">
                      <div class="tm-post__titleRow">
                        <strong class="tm-post__titleText">
                          {{
                            commercialComposerPreview.title ||
                            commercialComposerPreview.commercialSource
                          }}
                        </strong>
                        <span
                          v-if="commercialComposerPreview.merchantDomain"
                          class="tm-post__merchantDomain"
                        >
                          {{ commercialComposerPreview.merchantDomain }}
                        </span>
                      </div>

                      <p class="tm-post__text tm-post__text--social">
                        {{ commercialComposerPreview.description }}
                      </p>

                      <div class="tm-post__priceRow">
                        <strong
                          v-if="commercialComposerPreview.priceNowLabel"
                          class="tm-post__priceNow"
                        >
                          {{ commercialComposerPreview.priceNowLabel }}
                        </strong>
                        <span
                          v-if="commercialComposerPreview.priceWasLabel"
                          class="tm-post__priceWas"
                        >
                          {{ commercialComposerPreview.priceWasLabel }}
                        </span>
                        <span
                          v-if="commercialComposerPreview.discountLabel"
                          class="tm-post__discount"
                        >
                          {{ commercialComposerPreview.discountLabel }}
                        </span>
                        <span
                          v-if="commercialComposerPreview.commissionLabel"
                          class="tm-post__commission"
                        >
                          {{ commercialComposerPreview.commissionLabel }}
                        </span>
                      </div>
                    </div>
                  </article>
                </section>
              </form>
            </section>
          </div>
        </section>

        <section class="tm-card tm-feed-card">
          <div class="tm-card-head tm-card-head--row">
            <div>
              <h2>Komerční feed</h2>
            </div>
            <button
              type="button"
              class="tm-btn tm-btn-ghost tm-btn-sm"
              @click="reloadData"
            >
              🔄
            </button>
          </div>

          <div class="tm-feed-toolbar">
            <label class="tm-feed-search">
              <span class="tm-feed-search__icon">🔎</span>
              <input
                v-model.trim="commercialQuery"
                type="text"
                class="tm-feed-search__input"
                placeholder="Hledat značku, shop, produkt nebo deal…"
              />
            </label>

            <div class="tm-feed-filters">
              <select v-model="commercialTypeFilter" class="tm-feed-select">
                <option value="ALL">Vše</option>
                <option value="COMMISSION">Provize</option>
                <option value="CLICK">Kliky</option>
                <option value="AFFILIATE_SOCIAL_ORDER">Objednávky</option>
                <option value="AFFILIATE_SOCIAL_CLICK">Klik content</option>
                <option value="AFFILIATE_SOCIAL_MANUAL">Manuální</option>
                <option value="FLASH_DEAL">Flash deal</option>
                <option value="DEALER_OFFER">Dealer nabídka</option>
                <option value="PRODUCT_DROP">Product drop</option>
                <option value="PROMO">Promo</option>
              </select>

              <select v-model="commercialSort" class="tm-feed-select">
                <option value="NEWEST">Nejnovější</option>
                <option value="BEST_COMMISSION">Nejvyšší provize</option>
                <option value="BEST_DISCOUNT">Nejvyšší sleva</option>
                <option value="TOP_REVENUE">Nejvyšší obrat</option>
              </select>
            </div>
          </div>

          <div
            v-if="availableCommercialBrands.length"
            class="tm-brand-bar"
            aria-label="Brand filtry"
          >
            <button
              type="button"
              class="tm-brand-chip tm-brand-chip--all"
              :class="{
                'tm-brand-chip--active': commercialBrandFilter === 'ALL',
              }"
              @click="commercialBrandFilter = 'ALL'"
            >
              <span
                class="tm-brand-chip__logoWrap tm-brand-chip__logoWrap--all"
              >
                <span class="tm-brand-chip__logoFallback">ALL</span>
              </span>
              <span class="tm-brand-chip__text">
                <strong>Vše</strong>
              </span>
            </button>

            <button
              v-for="brand in availableCommercialBrands"
              :key="`brand-${brand}`"
              type="button"
              class="tm-brand-chip"
              :class="{
                'tm-brand-chip--active': commercialBrandFilter === brand,
              }"
              @click="commercialBrandFilter = brand"
            >
              <span class="tm-brand-chip__logoWrap">
                <img
                  v-if="brandLogoUrlByName(brand)"
                  :src="brandLogoUrlByName(brand)"
                  :alt="brand"
                  class="tm-brand-chip__logoImg"
                  loading="lazy"
                  referrerpolicy="no-referrer"
                  @error="onBrandLogoError"
                />
                <span
                  class="tm-brand-chip__logoFallback"
                  :class="{
                    'tm-brand-chip__logoFallback--hidden':
                      !!brandLogoUrlByName(brand),
                  }"
                >
                  {{ brandMonogramByName(brand) }}
                </span>
              </span>

              <span class="tm-brand-chip__text">
                <strong>{{ brand }}</strong>
              </span>
            </button>
          </div>

          <div class="tm-feed-list">
            <article v-if="eventsLoading" class="tm-post tm-post--empty">
              <div class="tm-post__head">
                <div class="tm-post__avatar">⏳</div>
                <div class="tm-post__meta">
                  <strong>Načítám komerční feed…</strong>
                  <span>Čekám na externí nabídky a kampaně</span>
                </div>
              </div>
            </article>

            <article
              v-else-if="filteredCommercialFeedItems.length === 0"
              class="tm-post tm-post--empty"
            >
              <div class="tm-post__head">
                <div class="tm-post__avatar">🌙</div>
                <div class="tm-post__meta">
                  <strong>Komerční feed je zatím prázdný</strong>
                  <span>
                    Jakmile dorazí externí nabídky, akce nebo dealy, objeví se
                    tady.
                  </span>
                </div>
              </div>
            </article>

            <article
              v-for="item in visibleCommercialFeedItems"
              :key="item.id"
              class="tm-post tm-post--social tm-post--commercial"
            >
              <div class="tm-post__head tm-post__head--socialCard">
                <div class="tm-post__authorBlock">
                  <div class="tm-post__authorAvatarWrap">
                    <img
                      v-if="item.authorAvatarUrl"
                      :src="item.authorAvatarUrl"
                      :alt="item.authorName || item.commercialSource"
                      class="tm-post__authorAvatarImg"
                      loading="lazy"
                    />
                    <div v-else class="tm-post__avatar tm-post__avatar--social">
                      {{ item.feedIcon }}
                    </div>
                  </div>

                  <div class="tm-post__meta tm-post__meta--social">
                    <strong class="tm-post__authorLine">
                      {{ item.authorName || item.commercialSource }}
                    </strong>
                    <span v-if="item.authorHandle" class="tm-post__handleLine">
                      @{{ item.authorHandle }}
                    </span>
                    <span class="tm-post__subLine">
                      {{ item.commercialSource }}
                      <template v-if="item.sourcePlatform">
                        • {{ item.sourcePlatform }}</template
                      >
                      <template v-if="item.brand"> • {{ item.brand }}</template>
                      • {{ formatDateTime(item.createdAt) }}
                    </span>
                  </div>
                </div>

                <div class="tm-post__headBadges">
                  <span class="tm-post__disclosure">{{
                    item.disclosureLabel
                  }}</span>
                  <span class="tm-tag" :class="tagClass(item.type)">
                    {{ item.commercialStatus }}
                  </span>
                </div>
              </div>

              <div
                class="tm-post__media"
                :class="{
                  'tm-post__media--empty': !commercialCardHasMedia(item),
                }"
              >
                <video
                    v-if="commercialCardVideo(item)"
                    class="tm-post__mediaVideo"
                    :src="commercialCardVideo(item)"
                    :poster="commercialCardPoster(item)"
                    controls
                    playsinline
                    preload="metadata"
                  ></video>
                  <img
                    v-else-if="commercialCardImage(item)"
                    :src="commercialCardImage(item)"
                    :alt="item.title || item.commercialSource"
                    class="tm-post__mediaImg"
                    loading="lazy"
                    @error="onCommercialCardImageError(item, $event)"
                  />
                  <div v-else class="tm-post__mediaFallback">
                  <span class="tm-post__mediaFallbackIcon">🛍️</span>
                  <strong>{{ item.title || item.commercialSource }}</strong>
                  <span>{{ item.merchantDomain }}</span>
                </div>

                <div class="tm-post__mediaBadges">
                  <span
                    v-if="item.discountLabel"
                    class="tm-post__mediaBadge tm-post__mediaBadge--hot"
                  >
                    {{ item.discountLabel }}
                  </span>
                  <span v-if="item.priceNowLabel" class="tm-post__mediaBadge">
                    {{ item.priceNowLabel }}
                  </span>
                  <span
                      v-if="item.galleryCount > 1"
                      class="tm-post__mediaBadge"
                    >
                      📷 {{ item.galleryCount }}
                    </span>
                    <span
                      v-if="commercialCardVideo(item)"
                      class="tm-post__mediaBadge"
                    >
                      ▶ Video
                    </span>
                    <span v-if="item.kind" class="tm-post__mediaBadge">
                      {{ item.kind }}
                    </span>
                    <span v-if="item.previewStatus" class="tm-post__mediaBadge">
                      {{ item.previewStatus }}
                    </span>

                  <span
                    v-if="item.brand || item.commercialSource"
                    class="tm-post__mediaBrand"
                  >
                    <span class="tm-post__mediaBrandLogoWrap">
                      <img
                        v-if="brandLogoUrlByItem(item)"
                        :src="brandLogoUrlByItem(item)"
                        :alt="brandNameByItem(item)"
                        class="tm-post__mediaBrandLogoImg"
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        @error="onBrandLogoError"
                      />
                      <span
                        class="tm-post__mediaBrandFallback"
                        :class="{
                          'tm-post__mediaBrandFallback--hidden':
                            !!brandLogoUrlByItem(item),
                        }"
                      >
                        {{ brandMonogramByName(brandNameByItem(item)) }}
                      </span>
                    </span>
                    <span class="tm-post__mediaBrandText">{{
                      brandNameByItem(item)
                    }}</span>
                  </span>
                </div>
              </div>

              <div class="tm-post__body tm-post__body--social">
                <div class="tm-post__titleRow">
                  <div class="tm-post__brandLockup">
                    <span class="tm-post__brandLogoWrap">
                      <img
                        v-if="brandLogoUrlByItem(item)"
                        :src="brandLogoUrlByItem(item)"
                        :alt="brandNameByItem(item)"
                        class="tm-post__brandLogoImg"
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        @error="onBrandLogoError"
                      />
                      <span
                        class="tm-post__brandLogoFallback"
                        :class="{
                          'tm-post__brandLogoFallback--hidden':
                            !!brandLogoUrlByItem(item),
                        }"
                      >
                        {{ brandMonogramByName(brandNameByItem(item)) }}
                      </span>
                    </span>

                    <div class="tm-post__brandMeta">
                      <strong class="tm-post__titleText">
                        {{ item.title || item.commercialSource }}
                      </strong>
                      <span class="tm-post__brandName">{{
                        brandNameByItem(item)
                      }}</span>
                    </div>
                  </div>

                  <span
                    v-if="item.merchantDomain"
                    class="tm-post__merchantDomain"
                  >
                    {{ item.merchantDomain }}
                  </span>
                </div>

                <p class="tm-post__text tm-post__text--social">
                  {{ commercialItemText(item) }}
                </p>

                <div class="tm-post__priceRow">
                  <strong v-if="item.priceNowLabel" class="tm-post__priceNow">
                    {{ item.priceNowLabel }}
                  </strong>
                  <span v-if="item.priceWasLabel" class="tm-post__priceWas">
                    {{ item.priceWasLabel }}
                  </span>
                  <span v-if="item.discountLabel" class="tm-post__discount">
                    {{ item.discountLabel }}
                  </span>
                  <span v-if="item.commissionLabel" class="tm-post__commission">
                    {{ item.commissionLabel }}
                  </span>
                </div>

                <div class="tm-post__chips">
                  <span v-if="item.sourceType" class="tm-chip">{{
                    item.sourceType
                  }}</span>
                  <span v-if="item.category" class="tm-chip">{{
                    item.category
                  }}</span>
                  <span v-if="item.brand" class="tm-chip"
                    >Brand: {{ item.brand }}</span
                  >
                  <span v-if="item.sourcePlatform" class="tm-chip"
                    >Platforma: {{ item.sourcePlatform }}</span
                  >
                  <span v-if="item.sellerLabel" class="tm-chip"
                    >Prodejce: {{ item.sellerLabel }}</span
                  >
                  <span
                    v-if="item.amount != null"
                    class="tm-chip tm-chip--money"
                  >
                    {{ money(item.amount, item.currency) }}
                  </span>
                  <span v-if="item.grossAmount != null" class="tm-chip">
                    Obrat {{ money(item.grossAmount, item.currency) }}
                  </span>
                  <span v-if="item.status" class="tm-chip">{{
                    item.status
                  }}</span>
                </div>

                <div class="tm-post__statsBar">
                  <span class="tm-post__statPill"
                    >👁 {{ Number(item.stats?.opens || 0) }}</span
                  >
                  <span class="tm-post__statPill"
                    >🖱 {{ Number(item.stats?.clicks || 0) }}</span
                  >
                  <span class="tm-post__statPill"
                    >🔁 {{ Number(item.stats?.shares || 0) }}</span
                  >
                  <span class="tm-post__statPill"
                    >💾 {{ Number(item.stats?.saves || 0) }}</span
                  >
                  <span class="tm-post__statPill"
                    >🛒 {{ Number(item.stats?.conversions || 0) }}</span
                  >
                </div>
              </div>

              <div class="tm-post__actions">
                <button
                  type="button"
                  class="tm-post__actionBtn tm-post__actionBtn--money"
                  @click="openCommercialItem(item)"
                >
                  Získat provizi
                </button>
                <button
                  type="button"
                  class="tm-post__actionBtn tm-post__actionBtn--primary"
                  @click="openCommercialItem(item)"
                >
                  Zobrazit nabídku
                </button>
                <button
                  type="button"
                  class="tm-post__actionBtn tm-post__actionBtn--share"
                  @click="shareCommercialItem(item)"
                >
                  Sdílet
                </button>
              </div>
            </article>
            <div v-if="totalCommercialFeedItems > 0" class="tm-feed-more">
              <span class="tm-feed-more__meta">
                Zobrazeno {{ visibleCommercialFeedItems.length }} z
                {{ totalCommercialFeedItems }}
              </span>

              <button
                v-if="hasMoreCommercialFeedItems"
                type="button"
                class="tm-feed-more__btn"
                @click="showMoreCommercialFeedItems"
              >
                Načíst další
              </button>

              <span v-else class="tm-feed-more__done"
                >Všechny nabídky načteny</span
              >
            </div>
          </div>
        </section>
      </section>
    </main>

    <footer class="tm-footer">
      <div class="tm-footer-inner">
        <p>© 2026 TrezzoSocial / TrezzoMarket • Affiliate Social</p>
        <div class="tm-footer-links">
          <a href="/affiliate">Affiliate centrum</a>
          <a href="/affiliate/topup">Topup</a>
          <a href="/affiliate/topup/success">Success</a>
          <a href="/kontakt">Kontakt</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import ENDPOINTS from "@/api/endpoints.js";
import httpClient from "@/services/httpClient.js";
import { computed, onMounted, ref, watch } from "vue";
import { RouterLink, useRouter } from "vue-router";
import { ACCOUNT_TYPE_KEY, ROUTE_NAMES } from "../../router";

const router = useRouter();

const summary = ref(null);
const summaryMetaTs = ref(null);
const lastClickAt = ref(null);
const lastCommissionAt = ref(null);
const events = ref([]);
const eventsLoading = ref(false);

const commercialComposer = ref({
  url: "",
  title: "",
  merchant: "",
  category: "AFFILIATE_SOCIAL_MANUAL",
  imageUrl: "",
  description: "",
  priceWas: "",
  priceNow: "",
  commissionRate: "",
  disclosureLabel: "Affiliate",
});

const commercialComposerSubmitting = ref(false);
const commercialComposerError = ref("");
const commercialComposerSuccess = ref("");
const composerOpen = ref(false);

const commercialPreviewResolving = ref(false);
const commercialPreviewResolvedUrl = ref("");
const commercialPreviewAuto = ref({
  title: "",
  description: "",
  imageUrl: "",
  gallery: [],
  videoUrl: "",
  posterUrl: "",
  mediaType: "",
  merchant: "",
  merchantDomain: "",
  kind: "",
  status: "",
  priceNow: null,
  priceWas: null,
  currency: "",
});
let commercialPreviewTimer = null;

function parseComposerNumber(value) {
  const n = Number(
    String(value ?? "")
      .replace(",", ".")
      .trim(),
  );
  return Number.isFinite(n) ? n : null;
}

function extractMerchantDomain(rawUrl) {
  try {
    const raw = String(rawUrl || "").trim();
    if (!raw) return "";
    return new URL(raw).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function applyCommercialPreviewData(data = {}) {
  const form = commercialComposer.value || {};
  const nextTitle = String(data.title || "").trim();
  const nextDescription = String(data.description || "").trim();
  const nextImageUrl = String(data.imageUrl || "").trim();
  const nextGallery = Array.isArray(data.gallery)
    ? data.gallery.map((x) => String(x || "").trim()).filter(Boolean).slice(0, 12)
    : [];
  const nextVideoUrl = String(data.videoUrl || "").trim();
  const nextPosterUrl = String(data.posterUrl || "").trim();
  const nextMediaType = String(data.mediaType || "").trim();
  const nextMerchant = String(
    data.merchant || data.merchantName || data.merchantDomain || "",
  ).trim();
  const nextMerchantDomain = String(data.merchantDomain || "").trim();
  const nextKind = String(data.kind || data.previewKind || "").trim();
  const nextStatus = String(data.status || data.previewStatus || "").trim();
  const nextPriceNow = data.priceNow ?? null;
  const nextPriceWas = data.priceWas ?? null;
  const nextCurrency = String(data.currency || "").trim();

  const prevAuto = commercialPreviewAuto.value || {};

  if (
    !String(form.title || "").trim() ||
    String(form.title || "").trim() === String(prevAuto.title || "").trim()
  ) {
    form.title = nextTitle;
  }
  if (
    !String(form.description || "").trim() ||
    String(form.description || "").trim() ===
      String(prevAuto.description || "").trim()
  ) {
    form.description = nextDescription;
  }
  if (
    !String(form.imageUrl || "").trim() ||
    String(form.imageUrl || "").trim() ===
      String(prevAuto.imageUrl || "").trim()
  ) {
    form.imageUrl = nextImageUrl;
  }
  if (
    !String(form.merchant || "").trim() ||
    String(form.merchant || "").trim() ===
      String(prevAuto.merchant || "").trim()
  ) {
    form.merchant = nextMerchant;
  }

  commercialPreviewAuto.value = {
    title: nextTitle,
    description: nextDescription,
    imageUrl: nextImageUrl,
    gallery: nextGallery,
    videoUrl: nextVideoUrl,
    posterUrl: nextPosterUrl,
    mediaType: nextMediaType,
    merchant: nextMerchant,
    merchantDomain: nextMerchantDomain,
    kind: nextKind,
    status: nextStatus,
    priceNow: nextPriceNow,
    priceWas: nextPriceWas,
    currency: nextCurrency,
  };

  if (nextPriceNow != null && !String(form.priceNow || "").trim()) {
    form.priceNow = String(nextPriceNow);
  }
  if (nextPriceWas != null && !String(form.priceWas || "").trim()) {
    form.priceWas = String(nextPriceWas);
  }
}

async function resolveCommercialPreviewFromUrl(rawUrl) {
  const url = String(rawUrl || "").trim();

  if (commercialPreviewTimer) {
    clearTimeout(commercialPreviewTimer);
    commercialPreviewTimer = null;
  }

  if (!url || !/^https?:\/\//i.test(url)) {
    commercialPreviewResolving.value = false;
    commercialPreviewResolvedUrl.value = "";
    commercialPreviewAuto.value = {
      title: "",
      description: "",
      imageUrl: "",
      gallery: [],
      videoUrl: "",
      posterUrl: "",
      mediaType: "",
      merchant: "",
      merchantDomain: "",
      kind: "",
      status: "",
      priceNow: null,
      priceWas: null,
      currency: "",
    };
    return;
  }

  commercialPreviewTimer = setTimeout(async () => {
    try {
      commercialPreviewResolving.value = true;
      const r = await apiFetch(
        `/api/affiliate/preview?url=${encodeURIComponent(url)}`,
      );
      const data = r?.data?.data || r?.data || null;
      commercialPreviewResolvedUrl.value = url;
      applyCommercialPreviewData({
        title: data?.title || "",
        description: data?.description || "",
        imageUrl: data?.imageUrl || "",
        gallery: Array.isArray(data?.gallery) ? data.gallery : [],
        videoUrl: data?.videoUrl || "",
        posterUrl: data?.posterUrl || "",
        mediaType: data?.mediaType || "",
        kind: data?.kind || data?.meta?.kind || "",
        status: data?.status || data?.meta?.status || "",
        priceNow: data?.priceNow ?? null,
        priceWas: data?.priceWas ?? null,
        currency: data?.currency || "",
        merchant:
          data?.merchantName || data?.merchant || data?.merchantDomain || "",
        merchantDomain: data?.merchantDomain || "",
      });
    } catch (err) {
      console.error("Chyba při načítání affiliate preview:", err);
    } finally {
      commercialPreviewResolving.value = false;
    }
  }, 500);
}

const commercialComposerPreview = computed(() => {
  const form = commercialComposer.value || {};
  const url = String(form.url || "").trim();
  const title = String(form.title || "").trim();
  const merchant = String(form.merchant || "").trim();
  const description = String(form.description || "").trim();
  const imageUrl = String(form.imageUrl || "").trim();
  const category = String(form.category || "AFFILIATE_SOCIAL_MANUAL").trim();
  const disclosureLabel = String(form.disclosureLabel || "Affiliate").trim();

  const priceNow = parseComposerNumber(form.priceNow);
  const priceWas = parseComposerNumber(form.priceWas);
  const commissionRateRaw = parseComposerNumber(form.commissionRate);
  const commissionRate =
    commissionRateRaw != null
      ? Math.max(0, Math.min(commissionRateRaw / 100, 1))
      : null;

  const merchantDomain = extractMerchantDomain(url);
  const commercialSource = merchant || merchantDomain || "Externí zdroj";

  const discountPercent =
    priceNow != null && priceWas != null && Number(priceWas) > Number(priceNow)
      ? Math.round(
          ((Number(priceWas) - Number(priceNow)) / Number(priceWas)) * 100,
        )
      : null;

  const priceNowLabel =
    priceNow != null ? money(priceNow, summaryCurrency.value) : "";
  const priceWasLabel =
    priceWas != null ? money(priceWas, summaryCurrency.value) : "";
  const discountLabel =
    discountPercent != null ? `-${Math.abs(Number(discountPercent))}%` : "";
  const commissionLabel =
    commissionRate != null ? `Provize ${percent(commissionRate)}` : "";

  if (!url && !title && !merchant && !description && !imageUrl) return null;

  return {
    id: `preview-${Date.now()}`,
    type: "MANUAL",
    createdAt: new Date().toISOString(),
    source: commercialSource,
    sourceType: category,
    title: title || commercialSource,
    description:
      description ||
      "Ruční komerční nabídka připravená k publikaci do affiliate feedu.",
    amount: priceNow,
    grossAmount: priceWas,
    commissionRate,
    currency: summaryCurrency.value || "CZK",
    status: "DRAFT",
    targetUrl: url,
    offerUrl: url,
    sourceUrl: url,
    url,
    landingUrl: url,
    merchantDomain,
    mediaUrl: imageUrl,
    imageUrl,
    gallery: Array.isArray(commercialPreviewAuto.value?.gallery)
      ? commercialPreviewAuto.value.gallery
      : imageUrl
        ? [imageUrl]
        : [],
    videoUrl: commercialPreviewAuto.value?.videoUrl || "",
    posterUrl: commercialPreviewAuto.value?.posterUrl || imageUrl || "",
    mediaType: commercialPreviewAuto.value?.mediaType || (commercialPreviewAuto.value?.videoUrl ? "video" : imageUrl ? "image" : "none"),
    kind: commercialPreviewAuto.value?.kind || "",
    previewStatus: commercialPreviewAuto.value?.status || "",
    commercialSource,
    commercialLabel: category || "Komerční nabídka",
    commercialStatus: "DRAFT",
    disclosureLabel: disclosureLabel || "Affiliate",
    priceNow,
    priceWas,
    priceNowLabel,
    priceWasLabel,
    discountPercent,
    discountLabel,
    commissionLabel,
    feedIcon: "✨",
    meta: {
      imageUrl,
      gallery: Array.isArray(commercialPreviewAuto.value?.gallery) ? commercialPreviewAuto.value.gallery : [],
      videoUrl: commercialPreviewAuto.value?.videoUrl || "",
      posterUrl: commercialPreviewAuto.value?.posterUrl || imageUrl || "",
      mediaType: commercialPreviewAuto.value?.mediaType || "",
      kind: commercialPreviewAuto.value?.kind || "",
      previewStatus: commercialPreviewAuto.value?.status || "",
      merchantName: commercialSource,
      domain: merchantDomain,
      category,
      disclosureLabel: disclosureLabel || "Affiliate",
      currentPrice: priceNow,
      originalPrice: priceWas,
      commissionRate,
      targetUrl: url,
      offerUrl: url,
      sourceUrl: url,
      url,
      landingUrl: url,
    },
  };
});

watch(
  () => commercialComposer.value.url,
  (url) => {
    resolveCommercialPreviewFromUrl(url);
  },
);

function openComposer() {
  commercialComposerError.value = "";
  commercialComposerSuccess.value = "";
  composerOpen.value = true;
}

function closeComposer() {
  composerOpen.value = false;
}

function resetCommercialComposer() {
  commercialComposer.value = {
    url: "",
    title: "",
    merchant: "",
    category: "AFFILIATE_SOCIAL_MANUAL",
    imageUrl: "",
    description: "",
    priceWas: "",
    priceNow: "",
    commissionRate: "",
    disclosureLabel: "Affiliate",
  };
  commercialComposerError.value = "";
  commercialComposerSuccess.value = "";
  commercialPreviewResolvedUrl.value = "";
  commercialPreviewResolving.value = false;
  commercialPreviewAuto.value = {
    title: "",
    description: "",
    imageUrl: "",
    gallery: [],
    videoUrl: "",
    posterUrl: "",
    mediaType: "",
    merchant: "",
    merchantDomain: "",
    kind: "",
    status: "",
    priceNow: null,
    priceWas: null,
    currency: "",
  };
  if (commercialPreviewTimer) {
    clearTimeout(commercialPreviewTimer);
    commercialPreviewTimer = null;
  }
}

async function publishCommercialComposer() {
  commercialComposerError.value = "";
  commercialComposerSuccess.value = "";

  const preview = commercialComposerPreview.value;

  if (!preview?.targetUrl) {
    commercialComposerError.value = "Doplň cílovou URL nabídky.";
    return;
  }

  if (!preview?.title) {
    commercialComposerError.value = "Doplň titulek nabídky.";
    return;
  }

  commercialComposerSubmitting.value = true;

  try {
    const payload = {
      targetUrl: preview.targetUrl,
      title: preview.title,
      description: preview.description || "",
      merchantName: preview.commercialSource || "",
      merchantDomain: preview.merchantDomain || "",
      category: preview.commercialLabel || "AFFILIATE_SOCIAL_MANUAL",
      postType: preview.sourceType || "AFFILIATE_SOCIAL_MANUAL",
      imageUrl: preview.imageUrl || preview.mediaUrl || "",
      gallery: Array.isArray(preview.gallery) && preview.gallery.length
        ? preview.gallery
        : preview.mediaUrl
          ? [preview.mediaUrl]
          : [],
      videoUrl: preview.videoUrl || "",
      posterUrl: preview.posterUrl || "",
      mediaType: preview.mediaType || "",
      kind: preview.kind || "",
      previewStatus: preview.previewStatus || "",
      priceWas: preview.priceWas ?? null,
      priceNow: preview.priceNow ?? null,
      commissionRate:
        preview.commissionRate != null ? Number(preview.commissionRate) : null,
      disclosureLabel: preview.disclosureLabel || "Affiliate",
      visibility: "PUBLIC",
    };

    const r = await apiFetch("/api/affiliate/posts", {
      method: "POST",
      body: payload,
    });

    const created = r?.data?.item || r?.data?.data?.item || null;

    if (!created?.id) {
      throw new Error("AFFILIATE_POST_CREATE_EMPTY_RESPONSE");
    }

    const mapped = {
      id: String(created?.id || `post-${Date.now()}`),
      type: String(created?.type || created?.postType || "SOCIAL_POST"),
      postType: String(created?.postType || ""),
      createdAt:
        created?.publishedAt || created?.createdAt || new Date().toISOString(),
      publishedAt: created?.publishedAt || null,
      source:
        created?.merchantName ||
        created?.merchantDomain ||
        created?.sourcePlatform ||
        created?.brand ||
        created?.source ||
        "",
      sourceType:
        created?.postType ||
        created?.sourcePlatform ||
        created?.sourceType ||
        "",
      title: created?.title || "",
      description: created?.description || "",
      amount: created?.amount ?? created?.commissionAmount ?? null,
      currency: created?.currency || summary.value?.stats?.currency || "CZK",
      registeredEmail: created?.registeredEmail || created?.email || "",
      status: created?.status || "",
      grossAmount: created?.grossAmount ?? created?.stats?.grossRevenue ?? null,
      commissionRate: created?.commissionRate ?? null,
      targetUrl:
        created?.targetUrl ||
        created?.offerUrl ||
        created?.sourceUrl ||
        created?.url ||
        created?.landingUrl ||
        "",
      authorName: created?.authorName || "",
      authorHandle: created?.authorHandle || "",
      authorAvatarUrl: created?.authorAvatarUrl || "",
      merchantName: created?.merchantName || "",
      merchantDomain: created?.merchantDomain || "",
      sourcePlatform: created?.sourcePlatform || "",
      brand: created?.brand || "",
      sellerLabel: created?.sellerLabel || "",
      disclosureLabel: created?.disclosureLabel || "Affiliate",
      imageUrl: created?.imageUrl || "",
      gallery: Array.isArray(created?.gallery) ? created.gallery : [],
      category: created?.category || "",
      externalId: created?.externalId || "",
      sku: created?.sku || "",
      priceNow: created?.priceNow ?? null,
      priceWas: created?.priceWas ?? null,
      discountPercent: created?.discountPercent ?? null,
      commissionLabel: created?.commissionLabel || "",
      visibility: created?.visibility || "PUBLIC",
      isActive: created?.isActive !== false,
      stats:
        created?.stats && typeof created.stats === "object"
          ? created.stats
          : {},
      meta:
        created?.meta && typeof created.meta === "object" ? created.meta : {},
    };

    events.value = [
      mapped,
      ...(Array.isArray(events.value) ? events.value : []),
    ];
    commercialComposerSuccess.value =
      "Nabídka byla publikována do affiliate social feedu.";
    resetCommercialComposer();
    composerOpen.value = false;
    commercialComposerSuccess.value =
      "Nabídka byla publikována do affiliate social feedu.";
  } catch (err) {
    commercialComposerError.value = "Publikace nabídky se nepodařila.";
    console.error("Chyba při publikaci commercial composeru:", err);
  } finally {
    commercialComposerSubmitting.value = false;
  }
}
const commercialQuery = ref("");
const commercialTypeFilter = ref("ALL");
const commercialSort = ref("NEWEST");

const commercialFeedItems = computed(() => {
  const rows = Array.isArray(recentEvents?.value) ? recentEvents.value : [];

  return rows.map((e, idx) => {
    const meta = e?.meta && typeof e.meta === "object" ? e.meta : {};

    const priceNow =
      e?.priceNow ??
      meta.currentPrice ??
      meta.priceNow ??
      meta.salePrice ??
      e?.amount ??
      null;

    const priceWas =
      e?.priceWas ??
      meta.originalPrice ??
      meta.priceWas ??
      meta.compareAtPrice ??
      e?.grossAmount ??
      null;

    const discountPercent =
      e?.discountPercent ??
      meta.discountPercent ??
      meta.discount ??
      (priceNow != null &&
      priceWas != null &&
      Number(priceWas) > Number(priceNow)
        ? Math.round(
            ((Number(priceWas) - Number(priceNow)) / Number(priceWas)) * 100,
          )
        : null);

    const merchantDomain =
      e?.merchantDomain ||
      meta.domain ||
      meta.merchantDomain ||
      (() => {
        try {
          const raw = String(
            e?.targetUrl ||
              e?.offerUrl ||
              e?.sourceUrl ||
              e?.url ||
              e?.landingUrl ||
              "",
          ).trim();
          if (!raw) return "";
          return new URL(raw).hostname.replace(/^www\./, "");
        } catch {
          return "";
        }
      })();

    const previewMeta =
      meta?.urlPreview && typeof meta.urlPreview === "object"
        ? meta.urlPreview
        : {};

    const gallery = [
      ...(Array.isArray(e?.gallery) ? e.gallery : []),
      ...(Array.isArray(meta?.gallery) ? meta.gallery : []),
      ...(Array.isArray(meta?.images) ? meta.images : []),
      ...(Array.isArray(previewMeta?.gallery) ? previewMeta.gallery : []),
    ].filter(Boolean);

    const previewGallery = Array.isArray(previewMeta?.gallery)
      ? previewMeta.gallery.filter(Boolean)
      : [];

    const mediaUrl =
      e?.imageUrl ||
      meta.imageUrl ||
      meta.image ||
      meta.thumbnailUrl ||
      meta.thumbnail ||
      previewMeta?.imageUrl ||
      (gallery.length ? gallery[0] : "") ||
      (previewGallery.length ? previewGallery[0] : "") ||
      "";

    const commercialSource =
      e?.merchantName ||
      e?.source ||
      meta.merchantName ||
      meta.shopName ||
      meta.brand ||
      merchantDomain ||
      "Externí zdroj";

    const commercialLabel =
      e?.category ||
      e?.sourceType ||
      e?.postType ||
      meta.category ||
      "Komerční nabídka";

    const commercialStatus = e?.status || eventTypeLabel(e?.type);

    const priceNowLabel =
      priceNow != null ? money(priceNow, e?.currency || "CZK") : "";

    const priceWasLabel =
      priceWas != null ? money(priceWas, e?.currency || "CZK") : "";

    const discountLabel =
      discountPercent != null ? `-${Math.abs(Number(discountPercent))}%` : "";

    const commissionLabel =
      e?.commissionLabel ||
      (e?.commissionRate != null ? `Provize ${percent(e.commissionRate)}` : "");

    const authorName =
      e?.authorName || meta.authorName || meta.creatorName || "Uživatel";
    const authorHandle =
      e?.authorHandle || meta.authorHandle || meta.creatorHandle || "";
    const authorAvatarUrl =
      e?.authorAvatarUrl || meta.authorAvatarUrl || meta.avatarUrl || "";

    const stats = e?.stats && typeof e.stats === "object" ? e.stats : {};

    return {
      ...e,
      id: e?.id || e?._id || `commercial-${idx}`,
      commercialSource,
      commercialLabel,
      commercialStatus,
      merchantDomain,
      mediaUrl,
      imageUrl: e?.imageUrl || meta.imageUrl || previewMeta?.imageUrl || mediaUrl || "",
      gallery,
      galleryCount: gallery.length,
      videoUrl: e?.videoUrl || meta.videoUrl || previewMeta?.videoUrl || "",
      posterUrl:
        e?.posterUrl ||
        meta.posterUrl ||
        previewMeta?.posterUrl ||
        mediaUrl ||
        "",
      mediaType:
        e?.mediaType ||
        meta.mediaType ||
        previewMeta?.mediaType ||
        (e?.videoUrl || meta.videoUrl || previewMeta?.videoUrl
          ? "video"
          : mediaUrl
            ? "image"
            : "none"),
      kind: e?.kind || meta.kind || previewMeta?.kind || "",
      previewStatus:
        e?.previewStatus ||
        meta.previewStatus ||
        previewMeta?.status ||
        previewMeta?.previewStatus ||
        "",
      priceNow,
      priceWas,
      priceNowLabel,
      priceWasLabel,
      discountPercent,
      discountLabel,
      commissionLabel,
      disclosureLabel:
        e?.disclosureLabel || meta.disclosureLabel || "Affiliate",
      sourcePlatform: e?.sourcePlatform || meta.sourcePlatform || "",
      brand: e?.brand || meta.brand || "",
      sellerLabel: e?.sellerLabel || meta.sellerLabel || "",
      authorName,
      authorHandle,
      authorAvatarUrl,
      stats,
      feedIcon:
        e?.type === "COMMISSION" ? "💸" : e?.type === "CLICK" ? "🔗" : "✨",
    };
  });
});

const commercialBrandFilter = ref("ALL");
const commercialFeedVisibleLimit = ref(30);

const availableCommercialBrands = computed(() => {
  const rows = Array.isArray(commercialFeedItems?.value)
    ? commercialFeedItems.value
    : [];
  const uniq = new Set();

  for (const item of rows) {
    const brand = String(
      item?.brand || item?.merchantName || item?.commercialSource || "",
    ).trim();

    if (brand) uniq.add(brand);
  }

  return Array.from(uniq).sort((a, b) => a.localeCompare(b, "cs"));
});

const filteredCommercialFeedItems = computed(() => {
  const q = String(commercialQuery.value || "")
    .trim()
    .toLowerCase();
  let rows = Array.isArray(commercialFeedItems?.value)
    ? [...commercialFeedItems.value]
    : [];

  if (commercialTypeFilter.value !== "ALL") {
    rows = rows.filter(
      (item) =>
        String(item?.type || "").toUpperCase() === commercialTypeFilter.value ||
        String(item?.sourceType || "").toUpperCase() ===
          commercialTypeFilter.value,
    );
  }

  if (commercialBrandFilter.value !== "ALL") {
    rows = rows.filter((item) => {
      const brand = String(
        item?.brand || item?.merchantName || item?.commercialSource || "",
      ).trim();

      return brand === commercialBrandFilter.value;
    });
  }

  if (q) {
    rows = rows.filter((item) => {
      const hay = [
        item?.commercialSource,
        item?.commercialLabel,
        item?.title,
        item?.description,
        item?.merchantDomain,
        item?.sourceType,
        item?.brand,
        item?.sellerLabel,
        item?.sourcePlatform,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return hay.includes(q);
    });
  }

  rows.sort((a, b) => {
    if (commercialSort.value === "BEST_COMMISSION") {
      return Number(b?.commissionRate || 0) - Number(a?.commissionRate || 0);
    }
    if (commercialSort.value === "BEST_DISCOUNT") {
      return Number(b?.discountPercent || 0) - Number(a?.discountPercent || 0);
    }
    if (commercialSort.value === "TOP_REVENUE") {
      return Number(b?.grossAmount || 0) - Number(a?.grossAmount || 0);
    }
    return String(b?.createdAt || "").localeCompare(String(a?.createdAt || ""));
  });

  return rows;
});

const visibleCommercialFeedItems = computed(() =>
  filteredCommercialFeedItems.value.slice(0, commercialFeedVisibleLimit.value),
);

const totalCommercialFeedItems = computed(
  () => filteredCommercialFeedItems.value.length,
);

const hasMoreCommercialFeedItems = computed(
  () =>
    visibleCommercialFeedItems.value.length < totalCommercialFeedItems.value,
);

function showMoreCommercialFeedItems() {
  commercialFeedVisibleLimit.value += 15;
}
const BRAND_DOMAINS = {
  alza: "alza.cz",
  temu: "temu.com",
  shein: "shein.com",
  aliexpress: "aliexpress.com",
  bmw: "bmw.com",
  mercedes: "mercedes-benz.com",
  audi: "audi.com",
  volvo: "volvocars.com",
  motora: "motora.cz",
  nike: "nike.com",
};

function normalizeBrandKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

function brandNameByItem(item) {
  return String(
    item?.brand ||
      item?.merchantName ||
      item?.commercialSource ||
      item?.sourcePlatform ||
      "Brand",
  ).trim();
}

function brandMonogramByName(name) {
  return String(name || "BR")
    .trim()
    .slice(0, 2)
    .toUpperCase();
}

function brandDomainByName(name) {
  const key = normalizeBrandKey(name);
  return BRAND_DOMAINS[key] || "";
}

function brandLogoUrlByName(_name) {
  return "";
}

function brandLogoUrlByItem(_item) {
  return "";
}

function onBrandLogoError(event) {
  const el = event?.target;
  if (!el) return;
  el.style.display = "none";
  const wrap = el.parentElement;
  if (!wrap) return;

  const fallback = wrap.querySelector(
    ".tm-brand-chip__logoFallback, .tm-post__mediaBrandFallback, .tm-post__brandLogoFallback",
  );

  if (!fallback) return;

  fallback.classList.remove(
    "tm-brand-chip__logoFallback--hidden",
    "tm-post__mediaBrandFallback--hidden",
    "tm-post__brandLogoFallback--hidden",
  );
}

/* TM_AFF_CARD_MEDIA_HELPERS_V2 */
function safeMediaUrl(raw) {
  const v = String(raw || "").trim();
  return /^https?:\/\//i.test(v) ? v : "";
}

function commercialCardImages(item) {
  const seen = new Set();
  const push = (arr, raw) => {
    const url = safeMediaUrl(raw);
    if (!url || seen.has(url)) return;
    seen.add(url);
    arr.push(url);
  };

  const out = [];
  const gallery = Array.isArray(item?.gallery) ? item.gallery : [];
  const preview =
    item?.meta?.urlPreview && typeof item.meta.urlPreview === "object"
      ? item.meta.urlPreview
      : {};
  const previewGallery = Array.isArray(preview?.gallery) ? preview.gallery : [];

  push(out, item?.mediaUrl);
  push(out, item?.imageUrl);
  for (const x of gallery) push(out, x);
  push(out, preview?.imageUrl);
  for (const x of previewGallery) push(out, x);

  return out;
}

function commercialCardImage(item) {
  const items = commercialCardImages(item);
  return items.length ? items[0] : "";
}

function onCommercialCardImageError(item, event) {
  const el = event?.target;
  if (!el) return;

  const candidates = commercialCardImages(item);
  const current = String(el.getAttribute("src") || "").trim();
  const idx = candidates.findIndex((x) => x === current);
  const next = idx >= 0 ? candidates[idx + 1] : candidates[0];

  if (next && next !== current) {
    el.src = next;
    return;
  }

  el.style.display = "none";
}
/* /TM_AFF_CARD_MEDIA_HELPERS_V2 */

function commercialItemText(item) {
  return item?.description || item?.title || eventSub(item);
}
function openCommercialItem(item) {
  try {
    const url =
      item?.targetUrl ||
      item?.offerUrl ||
      item?.sourceUrl ||
      item?.url ||
      item?.landingUrl ||
      "";
    if (!url || typeof window === "undefined") return;
    window.open(url, "_blank", "noopener,noreferrer");
  } catch {}
}

async function shareCommercialItem(item) {
  try {
    const url =
      item?.targetUrl ||
      item?.offerUrl ||
      item?.sourceUrl ||
      item?.url ||
      item?.landingUrl ||
      "";
    const text = [
      item?.commercialSource || "",
      commercialItemText(item) || "",
      url,
    ]
      .filter(Boolean)
      .join("\n");

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: item?.commercialSource || "Komerční nabídka",
          text,
          url: url || undefined,
        });
        return;
      } catch {}
    }

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    }
  } catch {}
}
const loadingSummary = ref(false);
const accountType = ref("FREE");

async function loadAccountTypeSSoT() {
  try {
    const me = await apiFetch("/api/auth/me");
    const u = me?.data?.user || me?.user || me?.data || me;
    const raw =
      u?.effectiveAccountType ||
      u?.accountType ||
      u?.tier ||
      u?.plan ||
      u?.role ||
      "";
    const norm = String(raw || "").toUpperCase();

    if (norm) {
      accountType.value = norm;
      try {
        localStorage.setItem(ACCOUNT_TYPE_KEY, norm);
      } catch {}
      return;
    }
  } catch (_) {}

  try {
    const ls = localStorage.getItem(ACCOUNT_TYPE_KEY);
    if (ls) accountType.value = String(ls).toUpperCase();
  } catch (_) {}
}

const referralUrl = computed(() => {
  if (typeof window === "undefined") return "";
  if (!summary.value?.code) return window.location.origin;
  return `${window.location.origin}/?ref=${encodeURIComponent(summary.value.code)}`;
});

const accountTypeLabel = computed(() => {
  switch (accountType.value) {
    case "PLUS":
      return "PLUS účet";
    case "BIZ":
      return "BIZ účet";
    case "ADMIN":
      return "ADMIN účet";
    default:
      return "FREE účet";
  }
});

const summaryCurrency = computed(() => {
  return String(summary.value?.stats?.currency || "CZK").toUpperCase();
});

const totalClicks = computed(() =>
  Number(summary.value?.stats?.totalClicks || 0),
);
const totalLeads = computed(() =>
  Number(summary.value?.stats?.totalLeads || 0),
);
const totalCommission = computed(() =>
  Number(summary.value?.stats?.totalCommission || 0),
);
const totalPending = computed(() =>
  Number(summary.value?.stats?.totalPending || 0),
);
const totalPaid = computed(() => Number(summary.value?.stats?.totalPaid || 0));
const commissionRateValue = computed(() =>
  Number(summary.value?.commissionRate || 0),
);

const recentEvents = computed(() => events.value.slice(0, 12));

async function apiFetch(path, options = {}) {
  try {
    return await httpClient.request(path, options);
  } catch (err) {
    if (err && (err.status === 401 || err.statusCode === 401)) {
      try {
        router.push({
          name: ROUTE_NAMES.LOGIN || ROUTE_NAMES.AUTH,
          query: { redirect: router.currentRoute.value.fullPath },
        });
      } catch {}
    }
    throw err;
  }
}

async function loadSummary() {
  loadingSummary.value = true;
  try {
    const r = await apiFetch(ENDPOINTS.affiliate.me);
    summary.value = r?.data || null;
    summaryMetaTs.value = r?.meta?.ts || null;
  } catch (err) {
    console.error("Chyba při načítání affiliate přehledu:", err);
  } finally {
    loadingSummary.value = false;
  }
}

async function loadEvents() {
  eventsLoading.value = true;

  try {
    const r = await apiFetch("/api/affiliate/feed?limit=100");
    const items =
      r?.data && Array.isArray(r.data.items)
        ? r.data.items
        : r?.data?.data && Array.isArray(r.data.data.items)
          ? r.data.data.items
          : [];

    events.value = items.map((x, i) => ({
      id: String(
        x?.id ||
          `${i}_${String(x?.publishedAt || x?.createdAt || x?.at || "")}`,
      ),
      type: String(x?.type || x?.postType || "SOCIAL_POST"),
      postType: String(x?.postType || ""),
      createdAt: x?.publishedAt || x?.createdAt || x?.at || null,
      publishedAt: x?.publishedAt || null,
      source:
        x?.merchantName ||
        x?.merchantDomain ||
        x?.sourcePlatform ||
        x?.brand ||
        x?.source ||
        "",
      sourceType: x?.postType || x?.sourcePlatform || x?.sourceType || "",
      title: x?.title || "",
      description: x?.description || "",
      amount: x?.amount ?? x?.commissionAmount ?? null,
      currency: x?.currency || summary.value?.stats?.currency || "CZK",
      registeredEmail: x?.registeredEmail || x?.email || "",
      status: x?.status || "",
      grossAmount: x?.grossAmount ?? x?.stats?.grossRevenue ?? null,
      commissionRate: x?.commissionRate ?? null,
      targetUrl:
        x?.targetUrl ||
        x?.offerUrl ||
        x?.sourceUrl ||
        x?.url ||
        x?.landingUrl ||
        "",
      authorName: x?.authorName || "",
      authorHandle: x?.authorHandle || "",
      authorAvatarUrl: x?.authorAvatarUrl || "",
      merchantName: x?.merchantName || "",
      merchantDomain: x?.merchantDomain || "",
      sourcePlatform: x?.sourcePlatform || "",
      brand: x?.brand || "",
      sellerLabel: x?.sellerLabel || "",
      disclosureLabel: x?.disclosureLabel || "Affiliate",
      imageUrl: x?.imageUrl || "",
      gallery: Array.isArray(x?.gallery) ? x.gallery : [],
      category: x?.category || "",
      externalId: x?.externalId || "",
      sku: x?.sku || "",
      priceNow: x?.priceNow ?? null,
      priceWas: x?.priceWas ?? null,
      discountPercent: x?.discountPercent ?? null,
      commissionLabel: x?.commissionLabel || "",
      visibility: x?.visibility || "PUBLIC",
      isActive: x?.isActive !== false,
      stats: x?.stats && typeof x.stats === "object" ? x.stats : {},
      meta: x?.meta && typeof x.meta === "object" ? x.meta : {},
    }));

    const clicks = events.value
      .filter((e) => e.type === "CLICK")
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

    const commissions = events.value
      .filter((e) => e.type === "COMMISSION")
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

    lastClickAt.value = clicks[0]?.createdAt || null;
    lastCommissionAt.value = commissions[0]?.createdAt || null;
  } catch (err) {
    console.error("Chyba při načítání affiliate SaaS feedu:", err);
  } finally {
    eventsLoading.value = false;
  }
}

async function rotateCode() {
  if (
    !window.confirm(
      "Opravdu chceš vygenerovat nový kód? Starý odkaz přestane fungovat.",
    )
  ) {
    return;
  }

  try {
    await apiFetch(ENDPOINTS.affiliate.rotate, { method: "POST" });
    await Promise.all([loadSummary(), loadEvents()]);
  } catch (err) {
    console.error("Chyba při generování nového kódu:", err);
  }
}

async function reloadData() {
  await loadAccountTypeSSoT();
  await Promise.all([loadSummary(), loadEvents()]);
}

const formatDateTime = (value) => {
  if (!value) return "—";

  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "—";

  return dt.toLocaleString("cs-CZ", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const money = (value, currency = null) => {
  const n = Number(value || 0);
  const usedCurrency = String(
    currency || summaryCurrency.value || "CZK",
  ).toUpperCase();

  try {
    return new Intl.NumberFormat("cs-CZ", {
      style: "currency",
      currency: usedCurrency,
      maximumFractionDigits: 0,
    }).format(n);
  } catch {
    return `${n} ${usedCurrency}`;
  }
};

const percent = (value) => {
  const n = Number(value || 0) * 100;
  return `${new Intl.NumberFormat("cs-CZ", {
    maximumFractionDigits: 1,
  }).format(n)} %`;
};

const eventTypeLabel = (type) => {
  switch (type) {
    case "CLICK":
      return "Klik";
    case "COMMISSION":
      return "Odměna";
    case "REGISTRATION":
      return "Registrace";
    default:
      return "Událost";
  }
};

const tagClass = (type) => {
  switch (type) {
    case "CLICK":
      return "tm-tag-click";
    case "COMMISSION":
      return "tm-tag-commission";
    case "REGISTRATION":
      return "tm-tag-registration";
    default:
      return "";
  }
};

const eventTitle = (e) => {
  if (!e) return "Událost affiliate programu";

  if (e.title) return e.title;
  if (e.type === "CLICK") return "Někdo otevřel tvůj odkaz";
  if (e.type === "COMMISSION") return "Připsala se odměna";
  if (e.type === "REGISTRATION") return "Nový člověk přišel přes tebe";

  return "Událost affiliate programu";
};

const eventSub = (e) => {
  if (!e) return "";

  if (e.description) {
    return String(e.description);
  }

  if (e.type === "CLICK") {
    return e.source ? `Zdroj: ${String(e.source)}` : "Klik přes sdílený odkaz";
  }

  if (e.type === "REGISTRATION") {
    return e.registeredEmail
      ? `Registrace: ${String(e.registeredEmail)}`
      : "Nová registrace";
  }

  if (e.type === "COMMISSION") {
    if (e.amount != null) {
      const parts = [`Odměna: ${money(e.amount, e.currency)}`];

      if (e.grossAmount != null) {
        parts.push(`z objednávky ${money(e.grossAmount, e.currency)}`);
      }

      if (e.commissionRate != null) {
        parts.push(`sazba ${percent(e.commissionRate)}`);
      }

      return parts.join(" • ");
    }

    return "Započtená odměna";
  }

  return "";
};

const goHome = () => {
  router.push({ name: ROUTE_NAMES.HOME });
};

// TM_AFF_SCROLL_V1
function scrollToSection(selector) {
  try {
    const el = document.querySelector(selector);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch {}
}

const copyToClipboard = async (text, fallbackMsg) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    console.warn("Clipboard API selhalo:", err);
    alert(fallbackMsg || "Nepodařilo se zkopírovat obsah.");
  }
};

const copyCode = () => {
  if (!summary.value?.code) return;
  copyToClipboard(summary.value.code, "Kód zkopírován.");
};

const copyReferralUrl = () => {
  if (!referralUrl.value) return;
  copyToClipboard(referralUrl.value, "Odkaz zkopírován.");
};

onMounted(() => {
  reloadData();
});
</script>

<style scoped>
.tm-composer-modal {
  position: fixed;
  inset: 0;
  z-index: 140;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 88px 18px 28px;
  background: rgba(2, 6, 23, 0.72);
  backdrop-filter: blur(14px);
}

.tm-composer-modal__dialog {
  width: min(980px, 100%);
  max-height: calc(100vh - 120px);
  overflow: auto;
  border-radius: 28px;
}

.tm-composer-card--modal {
  margin: 0;
}

.tm-composer-head--social {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.tm-composer-close {
  appearance: none;
  border: 1px solid rgba(148, 163, 184, 0.16);
  background: rgba(15, 23, 42, 0.72);
  color: #e5eefc;
  border-radius: 999px;
  width: 42px;
  height: 42px;
  font: inherit;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  flex: 0 0 auto;
}

.tm-composer-close:hover {
  background: rgba(30, 41, 59, 0.92);
}

.tm-aff-rail-item--create {
  border-color: rgba(56, 189, 248, 0.35);
  background: linear-gradient(
    180deg,
    rgba(14, 116, 144, 0.92),
    rgba(3, 105, 161, 0.92)
  );
  color: #f8fafc;
}

.tm-aff-rail-item--create .tm-aff-rail-emoji,
.tm-aff-rail-item--create .tm-aff-rail-label {
  color: #f8fafc;
}
.tm-page {
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
  color: #e5e7eb;
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Inter",
    sans-serif;
  background:
    radial-gradient(circle at 12% 8%, rgba(56, 189, 248, 0.2), transparent 28%),
    radial-gradient(
      circle at 88% 10%,
      rgba(168, 85, 247, 0.22),
      transparent 30%
    ),
    radial-gradient(
      circle at 50% 85%,
      rgba(99, 102, 241, 0.18),
      transparent 34%
    ),
    radial-gradient(
      circle at 20% 70%,
      rgba(34, 197, 94, 0.12),
      transparent 32%
    ),
    linear-gradient(180deg, #040816 0%, #060b1f 42%, #090f26 72%, #070b1c 100%);
}

.tm-page *,
.tm-page *::before,
.tm-page *::after {
  box-sizing: border-box;
}

.tm-bg-orbit {
  position: fixed;
  inset: -30%;
  background:
    radial-gradient(
      circle at 10% 10%,
      rgba(34, 197, 94, 0.14),
      transparent 58%
    ),
    radial-gradient(
      circle at 85% 8%,
      rgba(59, 130, 246, 0.16),
      transparent 50%
    ),
    radial-gradient(
      circle at 20% 88%,
      rgba(236, 72, 153, 0.12),
      transparent 52%
    ),
    radial-gradient(
      circle at 70% 72%,
      rgba(168, 85, 247, 0.12),
      transparent 50%
    );
  opacity: 0.95;
  pointer-events: none;
  z-index: -2;
}

.tm-bg-grid {
  position: fixed;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.05) 1px, transparent 1px);
  background-size: 26px 26px;
  opacity: 0.45;
  mix-blend-mode: soft-light;
  pointer-events: none;
  z-index: -1;
}

.tm-header {
  position: sticky;
  top: 0;
  z-index: 50;
  backdrop-filter: blur(18px);
  background: linear-gradient(
    to bottom,
    rgba(15, 23, 42, 0.96),
    rgba(15, 23, 42, 0.88),
    rgba(15, 23, 42, 0.42),
    transparent
  );
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
}

.tm-header-inner {
  width: min(1400px, calc(100% - 28px));
  margin: 0 auto;
  padding: 0.8rem 0;
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.5fr);
  gap: 1rem;
  align-items: center;
}

.tm-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  cursor: pointer;
  width: fit-content;
}

.tm-logo-badge {
  width: 36px;
  height: 36px;
  border-radius: 999px;
  background: radial-gradient(circle at 30% 0, #a5b4fc, #22d3ee);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.92rem;
  color: #020617;
  box-shadow: 0 0 22px rgba(34, 211, 238, 0.42);
}

.tm-logo-text {
  font-weight: 750;
  font-size: 1.04rem;
  letter-spacing: 0.04em;
  color: #f8fafc;
}

.tm-logo-text span {
  color: #22d3ee;
}

.tm-nav {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.tm-nav-link {
  color: #dbe7ff;
  text-decoration: none;
  padding: 0.42rem 0.75rem;
  border-radius: 999px;
  font-size: 0.82rem;
  transition:
    background 0.18s ease,
    color 0.18s ease,
    border-color 0.18s ease,
    transform 0.18s ease;
  border: 1px solid transparent;
  background: rgba(15, 23, 42, 0.5);
}

.tm-nav-link:hover {
  color: #ffffff;
  border-color: rgba(56, 189, 248, 0.35);
  background: rgba(30, 64, 175, 0.24);
  transform: translateY(-1px);
}

.tm-account-pill {
  border-radius: 999px;
  padding: 0.35rem 0.8rem;
  border: 1px solid rgba(148, 163, 184, 0.36);
  background:
    radial-gradient(circle at 0 0, rgba(34, 197, 94, 0.16), transparent 60%),
    radial-gradient(
      circle at 100% 0,
      rgba(56, 189, 248, 0.16),
      transparent 55%
    ),
    rgba(15, 23, 42, 0.95);
  font-size: 0.77rem;
  font-weight: 700;
  color: #e0f2fe;
  box-shadow: 0 12px 28px rgba(2, 6, 23, 0.35);
}

.tm-main {
  width: min(1720px, calc(100% - 28px));
  margin: 0 auto;
  padding: 0.85rem 0 2.2rem;
  display: grid;
  grid-template-columns: 108px minmax(0, 1040px);
  gap: 1.35rem;
  align-items: start;
  justify-content: center;
}

.tm-side-left {
  position: sticky;
  top: 96px;
  align-self: start;
  margin-left: -18px;
}

.tm-aff-nav-card {
  width: 100%;
}

.tm-side,
.tm-center {
  max-width: 1040px;
  width: min(100%, 1040px);
}

.tm-card,
.tm-hero-card,
.tm-affiliate-panel,
.tm-composer-card,
.tm-stats-card,
.tm-feed-card {
  padding-top: 0.45rem;
  border-radius: 26px;
  border: 1px solid rgba(96, 165, 250, 0.1);
  background: linear-gradient(
    180deg,
    rgba(6, 12, 29, 0.8),
    rgba(7, 15, 34, 0.7)
  );
  box-shadow:
    0 14px 36px rgba(2, 6, 23, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.022);
}

.tm-card,
.tm-composer-card,
.tm-stats-card,
.tm-feed-card {
  padding: 1rem;
}

.tm-post--social {
  border-radius: 24px;
  border: 1px solid rgba(148, 163, 184, 0.14);
  background: linear-gradient(
    180deg,
    rgba(8, 15, 32, 0.96),
    rgba(6, 12, 24, 0.92)
  );
  box-shadow: 0 14px 30px rgba(2, 6, 23, 0.2);
}

.tm-post__avatar--social {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    0 8px 18px rgba(2, 6, 23, 0.22);
}

.tm-post__meta--social {
  gap: 0.18rem;
}

.tm-post__authorLine {
  display: block;
  font-size: 0.98rem;
}

.tm-post__subLine {
  display: block;
  color: rgba(191, 219, 254, 0.72);
}

.tm-post__body--social {
  padding-top: 0.2rem;
}

.tm-post__text--social {
  font-size: 0.98rem;
  line-height: 1.55;
}

.tm-post__actions {
  display: flex;
  gap: 0.55rem;
  flex-wrap: wrap;
  margin-top: 0.8rem;
  padding-top: 0.75rem;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
}

.tm-post__actionBtn {
  appearance: none;
  border: 1px solid rgba(96, 165, 250, 0.14);
  background: rgba(15, 23, 42, 0.72);
  color: #dbeafe;
  border-radius: 999px;
  padding: 0.52rem 0.9rem;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.tm-post__actionBtn:hover {
  background: rgba(30, 41, 59, 0.92);
}

.tm-post__actionBtn--primary {
  border-color: rgba(56, 189, 248, 0.38);
  background: linear-gradient(
    180deg,
    rgba(14, 116, 144, 0.92),
    rgba(3, 105, 161, 0.92)
  );
}

.tm-commercial-form {
  gap: 1rem;
}

.tm-commercial-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.tm-commercial-field {
  display: flex;
  flex-direction: column;
  gap: 0.42rem;
  min-width: 0;
}

.tm-commercial-field--full {
  grid-column: 1 / -1;
}

.tm-commercial-label {
  font-size: 0.8rem;
  font-weight: 700;
  color: #dbeafe;
}

.tm-commercial-input {
  width: 100%;
  min-width: 0;
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  background: rgba(8, 15, 32, 0.82);
  color: #f8fafc;
  padding: 0.82rem 0.9rem;
  font: inherit;
  outline: none;
}

.tm-commercial-input::placeholder {
  color: rgba(191, 219, 254, 0.42);
}

.tm-commercial-input:focus {
  border-color: rgba(56, 189, 248, 0.45);
  box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.08);
}

.tm-commercial-textarea {
  resize: vertical;
  min-height: 110px;
}

.tm-commercial-select {
  appearance: none;
}

.tm-commercial-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.tm-commercial-submit {
  border: 1px solid rgba(56, 189, 248, 0.38);
  background: linear-gradient(
    180deg,
    rgba(14, 116, 144, 0.92),
    rgba(3, 105, 161, 0.92)
  );
  color: #f8fafc;
}

.tm-commercial-state {
  margin: 0;
  border-radius: 14px;
  padding: 0.78rem 0.9rem;
  font-size: 0.9rem;
}

.tm-commercial-state--error {
  border: 1px solid rgba(248, 113, 113, 0.22);
  background: rgba(127, 29, 29, 0.24);
  color: #fecaca;
}

.tm-commercial-state--success {
  border: 1px solid rgba(74, 222, 128, 0.22);
  background: rgba(20, 83, 45, 0.28);
  color: #bbf7d0;
}

.tm-commercial-preview {
  margin-top: 0.25rem;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  padding-top: 1rem;
}

.tm-commercial-preview__head {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin-bottom: 0.85rem;
}

.tm-commercial-preview__head strong {
  color: #f8fafc;
}

.tm-commercial-preview__head span {
  color: #94a3b8;
  font-size: 0.82rem;
}

@media (max-width: 980px) {
  .tm-commercial-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.tm-feed-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.9rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.tm-feed-search {
  min-width: min(100%, 360px);
  flex: 1 1 320px;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  background: rgba(8, 15, 32, 0.76);
  padding: 0.72rem 0.9rem;
}

.tm-feed-search__icon {
  opacity: 0.78;
}

.tm-feed-search__input {
  width: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: #e5eefc;
  font: inherit;
}

.tm-feed-filters {
  display: flex;
  gap: 0.65rem;
  flex-wrap: wrap;
}

.tm-feed-select {
  appearance: none;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  background: rgba(8, 15, 32, 0.76);
  color: #dbeafe;
  font: inherit;
  padding: 0.7rem 0.95rem;
}

.tm-post--commercial {
  overflow: hidden;
}

.tm-post__headBadges {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
  margin-left: auto;
}

.tm-post__disclosure {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  border: 1px solid rgba(250, 204, 21, 0.24);
  background: rgba(120, 53, 15, 0.28);
  color: #fde68a;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.28rem 0.58rem;
}

.tm-post__media {
  position: relative;
  margin-top: 0.8rem;
  min-height: 220px;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.12);
  background: rgba(15, 23, 42, 0.72);
}

.tm-post__media--empty {
  display: grid;
  place-items: center;
}

.tm-post__mediaImg {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 220px;
  object-fit: cover;
}

.tm-post__mediaVideo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.tm-post__mediaFallback {
  min-height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  color: #dbeafe;
  text-align: center;
  padding: 1rem;
}

.tm-post__mediaFallbackIcon {
  font-size: 2rem;
}

.tm-post__mediaBadges {
  position: absolute;
  left: 0.9rem;
  right: 0.9rem;
  top: 0.9rem;
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.tm-post__mediaBadge {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 0.34rem 0.62rem;
  background: rgba(8, 15, 32, 0.88);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 800;
}

.tm-post__mediaBadge--hot {
  background: linear-gradient(
    180deg,
    rgba(220, 38, 38, 0.95),
    rgba(234, 88, 12, 0.95)
  );
}

.tm-post__titleRow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 0.45rem;
}

.tm-post__titleText {
  color: #f8fafc;
  font-size: 1rem;
}

.tm-post__merchantDomain {
  color: rgba(191, 219, 254, 0.72);
  font-size: 0.82rem;
}

.tm-post__priceRow {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
  margin: 0.7rem 0 0.8rem;
}

.tm-post__head--socialCard {
  align-items: flex-start;
}

.tm-post__authorBlock {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.tm-post__authorAvatarWrap {
  flex: 0 0 auto;
}

.tm-post__authorAvatarImg {
  width: 48px;
  height: 48px;
  border-radius: 999px;
  object-fit: cover;
  display: block;
  border: 1px solid rgba(148, 163, 184, 0.18);
  box-shadow: 0 8px 18px rgba(2, 6, 23, 0.22);
}

.tm-post__handleLine {
  display: block;
  color: #7dd3fc;
  font-size: 0.8rem;
}

.tm-post__statsBar {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-top: 0.8rem;
}

.tm-post__statPill {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  border-radius: 999px;
  padding: 0.34rem 0.6rem;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(148, 163, 184, 0.12);
  color: #cbd5e1;
  font-size: 0.78rem;
  font-weight: 700;
}

.tm-post__priceNow {
  color: #f8fafc;
  font-size: 1.05rem;
}

.tm-post__priceWas {
  color: rgba(191, 219, 254, 0.55);
  text-decoration: line-through;
}

.tm-post__discount {
  color: #fca5a5;
  font-weight: 800;
}

.tm-post__commission {
  color: #86efac;
  font-weight: 700;
}

.tm-card-head {
  margin-bottom: 0.85rem;
}

.tm-card-head--row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.tm-card-head h2,
.tm-card-head h3,
.tm-profile-card h2 {
  margin: 0;
}

.tm-card-head p,
.tm-muted {
  margin: 0;
  color: #cbd5f5;
  font-size: 0.86rem;
  line-height: 1.58;
}

.tm-hero-card {
  display: none;
}

.tm-hero-copy {
  min-width: 0;
}

.tm-hero-copy h1 {
  margin: 0.45rem 0 0.72rem;
  font-size: clamp(1.7rem, 2vw, 2.3rem);
  line-height: 1.08;
  color: #f8fafc;
}

.tm-hero-text {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.65;
  color: #cbd5f5;
}

.tm-hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.32rem 0.75rem;
  border-radius: 999px;
  font-size: 0.8rem;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(148, 163, 184, 0.34);
  color: #e5e7eb;
}

.tm-hero-badge-sm {
  font-size: 0.76rem;
}

.tm-hero-points {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: 1rem;
}

.tm-hero-point {
  padding: 0.48rem 0.78rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(148, 163, 184, 0.24);
  color: #e5e7eb;
  font-size: 0.8rem;
}

.tm-hero-side {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.tm-plan-badge {
  border-radius: 1rem;
  border: 1px solid rgba(129, 140, 248, 0.48);
  background:
    radial-gradient(circle at 0 0, rgba(56, 189, 248, 0.14), transparent 55%),
    rgba(15, 23, 42, 0.96);
  padding: 0.8rem 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
}

.tm-plan-label {
  font-weight: 700;
  color: #e0e7ff;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.73rem;
}

.tm-plan-text {
  color: #c7d2fe;
  font-size: 0.94rem;
  font-weight: 700;
}

.tm-hero-stats {
  display: grid;
  gap: 0.75rem;
}

.tm-hero-stat {
  padding: 0.8rem 0.9rem;
  border-radius: 0.95rem;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.18);
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.tm-hero-stat span {
  font-size: 0.78rem;
  color: #94a3b8;
}

.tm-hero-stat strong {
  font-size: 1rem;
  color: #f8fafc;
}

.tm-affiliate-panel {
  padding: 1rem;
}

.tm-affiliate-main {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
  margin-top: 0.2rem;
}

.tm-affiliate-code-block,
.tm-affiliate-link-block,
.tm-composer-input {
  min-width: 0;
  padding: 0.85rem;
  border-radius: 0.95rem;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.8);
}

.tm-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #94a3b8;
}

.tm-code-row {
  margin-top: 0.45rem;
  display: flex;
  gap: 0.55rem;
  align-items: center;
  flex-wrap: wrap;
  min-width: 0;
}

code {
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono",
    "Courier New", monospace;
  font-size: 0.8rem;
  padding: 0.42rem 0.65rem;
  border-radius: 0.8rem;
  background: rgba(15, 23, 42, 0.98);
  border: 1px dashed rgba(148, 163, 184, 0.34);
  color: #f8fafc;
  min-width: 0;
}

.tm-code-url {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tm-sub {
  margin-top: 0.5rem;
  font-size: 0.81rem;
  line-height: 1.55;
  color: #9ca3af;
}

.tm-affiliate-actions {
  margin-top: 0.85rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.85rem;
  font-size: 0.78rem;
  color: #94a3b8;
  flex-wrap: wrap;
}

.tm-inline-pills {
  display: flex;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.tm-inline-pill {
  padding: 0.28rem 0.62rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.24);
  color: #dbeafe;
  font-size: 0.75rem;
}

.tm-composer-head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.tm-composer-avatar,
.tm-post__avatar {
  width: 46px;
  height: 46px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  background: radial-gradient(circle at 0 0, #38bdf8, #818cf8);
  color: #020617;
  font-size: 1.15rem;
  box-shadow: 0 14px 32px rgba(37, 99, 235, 0.26);
}

.tm-composer-meta {
  min-width: 0;
}

.tm-composer-meta h2 {
  margin: 0 0 0.2rem;
  font-size: 1rem;
  color: #f8fafc;
}

.tm-composer-meta p {
  margin: 0;
  color: #cbd5f5;
  font-size: 0.84rem;
}

.tm-composer-body {
  margin-top: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.tm-composer-input strong {
  display: block;
  margin-bottom: 0.35rem;
  color: #f8fafc;
}

.tm-composer-input p {
  margin: 0;
  color: #cbd5f5;
  line-height: 1.55;
}

.tm-composer-tools,
.tm-post__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.tm-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.34rem 0.66rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.92);
  border: 1px solid rgba(148, 163, 184, 0.24);
  color: #dbeafe;
  font-size: 0.75rem;
}

.tm-chip--money {
  border-color: rgba(34, 197, 94, 0.35);
  color: #bbf7d0;
}

.tm-profile-points,
.tm-quick-actions,
.tm-tip-stack,
.tm-route-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.tm-mini-point,
.tm-quick-action,
.tm-route-link,
.tm-tip-box {
  border-radius: 0.95rem;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.82);
}

.tm-mini-point {
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr);
  gap: 0.7rem;
  padding: 0.85rem;
}

.tm-mini-point__icon {
  width: 42px;
  height: 42px;
  border-radius: 0.9rem;
  display: grid;
  place-items: center;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(148, 163, 184, 0.22);
  font-size: 1.05rem;
}

.tm-mini-point strong,
.tm-tip-box strong {
  color: #f8fafc;
  display: block;
  margin-bottom: 0.2rem;
}

.tm-mini-point p,
.tm-tip-box p {
  margin: 0;
  color: #cbd5f5;
  font-size: 0.82rem;
  line-height: 1.55;
}

.tm-quick-action,
.tm-route-link {
  width: 100%;
  padding: 0.8rem 0.85rem;
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  gap: 0.7rem;
  align-items: start;
  color: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}

.tm-quick-action span,
.tm-route-link span {
  width: 32px;
  height: 32px;
  border-radius: 0.85rem;
  display: grid;
  place-items: center;
  background: rgba(15, 23, 42, 0.96);
  border: 1px solid rgba(148, 163, 184, 0.22);
}

.tm-quick-action strong,
.tm-route-link strong {
  display: block;
  color: #f8fafc;
  margin-bottom: 0.18rem;
}

.tm-quick-action small,
.tm-route-link small {
  color: #9ca3af;
  font-size: 0.78rem;
}

.tm-side-sticky {
  position: sticky;
  top: 86px;
}

.tm-side-metrics {
  display: grid;
  gap: 0.7rem;
}

.tm-side-metric {
  padding: 0.8rem 0.85rem;
  border-radius: 0.95rem;
  background: rgba(15, 23, 42, 0.82);
  border: 1px solid rgba(148, 163, 184, 0.18);
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
}

.tm-side-metric span {
  font-size: 0.8rem;
  color: #94a3b8;
}

.tm-side-metric strong {
  color: #f8fafc;
  font-size: 0.95rem;
}

.tm-stats-grid {
  display: grid;
  gap: 0.85rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.tm-stat-card {
  padding: 0.95rem;
  min-width: 0;
  border-radius: 0.95rem;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.82);
}

.tm-stat-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.45rem;
}

.tm-stat-label {
  font-size: 0.8rem;
  color: #cbd5f5;
}

.tm-stat-value {
  font-size: 1.45rem;
  font-weight: 750;
  color: #f8fafc;
  line-height: 1.15;
}

.tm-stat-small {
  font-size: 0.9rem;
}

.tm-stat-footer {
  font-size: 0.77rem;
  line-height: 1.5;
  color: #94a3b8;
}

.tm-summary-strip {
  margin-top: 0.9rem;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
}

.tm-summary-item {
  padding: 0.75rem 0.82rem;
  border-radius: 0.95rem;
  background: rgba(15, 23, 42, 0.84);
  border: 1px solid rgba(148, 163, 184, 0.18);
}

.tm-summary-label {
  font-size: 0.72rem;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  display: block;
  margin-bottom: 0.22rem;
}

.tm-summary-item strong {
  color: #f8fafc;
  font-size: 0.95rem;
}

.tm-feed-list {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.tm-feed-more {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  flex-wrap: wrap;
  padding: 0.35rem 0 0.15rem;
}

.tm-feed-more__meta {
  color: #94a3b8;
  font-size: 0.84rem;
  font-weight: 600;
}

.tm-feed-more__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0.72rem 1rem;
  border-radius: 999px;
  border: 1px solid rgba(34, 211, 238, 0.24);
  background:
    linear-gradient(180deg, rgba(14, 165, 233, 0.18), rgba(8, 47, 73, 0.24)),
    rgba(15, 23, 42, 0.94);
  color: #e0f2fe;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform 0.16s ease,
    border-color 0.16s ease,
    box-shadow 0.16s ease;
}

.tm-feed-more__btn:hover {
  transform: translateY(-1px);
  border-color: rgba(34, 211, 238, 0.42);
  box-shadow: 0 10px 24px rgba(34, 211, 238, 0.14);
}

.tm-feed-more__done {
  color: #67e8f9;
  font-size: 0.84rem;
  font-weight: 700;
}
.tm-post {
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    border-color 0.18s ease;
}

.tm-post:hover {
  transform: translateY(-3px);
  border-color: rgba(34, 211, 238, 0.18);
  box-shadow:
    0 18px 48px rgba(2, 6, 23, 0.38),
    0 0 0 1px rgba(34, 211, 238, 0.08) inset;
}

.tm-post__media {
  min-height: 250px;
  border-radius: 22px;
  background:
    radial-gradient(
      circle at top left,
      rgba(34, 211, 238, 0.08),
      transparent 35%
    ),
    rgba(15, 23, 42, 0.82);
}

.tm-post__media::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(2, 6, 23, 0.26), transparent 42%);
  pointer-events: none;
}

.tm-post__mediaImg {
  min-height: 250px;
  transition: transform 0.28s ease;
}

.tm-post:hover .tm-post__mediaImg {
  transform: scale(1.04);
}

.tm-post__mediaBadge {
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 22px rgba(2, 6, 23, 0.24);
}

.tm-post__mediaBadge--hot {
  padding: 0.45rem 0.78rem;
  font-size: 0.82rem;
  box-shadow: 0 12px 28px rgba(234, 88, 12, 0.24);
}

.tm-post__mediaBrand {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.38rem 0.58rem 0.38rem 0.42rem;
  border-radius: 999px;
  background: rgba(8, 15, 32, 0.82);
  border: 1px solid rgba(148, 163, 184, 0.14);
  backdrop-filter: blur(10px);
}

.tm-post__mediaBrandLogoWrap {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}

.tm-post__mediaBrandLogoImg {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #fff;
}

.tm-post__mediaBrandFallback {
  color: #0f172a;
  font-size: 0.68rem;
  font-weight: 900;
  letter-spacing: 0.05em;
}

.tm-post__mediaBrandText {
  color: #f8fafc;
  font-size: 0.74rem;
  font-weight: 800;
}

.tm-post__brandLockup {
  display: flex;
  align-items: center;
  gap: 0.72rem;
  min-width: 0;
}

.tm-post__brandLogoWrap {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  overflow: hidden;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  box-shadow: 0 10px 24px rgba(2, 6, 23, 0.28);
}

.tm-post__brandLogoImg {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #fff;
}

.tm-post__brandLogoFallback {
  color: #0f172a;
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.05em;
}

.tm-post__brandMeta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.tm-post__brandName {
  color: #93c5fd;
  font-size: 0.75rem;
  font-weight: 700;
}

.tm-post__titleText {
  font-size: 1.08rem;
  font-weight: 850;
  line-height: 1.15;
}

.tm-post__merchantDomain {
  font-size: 0.8rem;
  color: #cbd5e1;
}

.tm-post__priceRow {
  align-items: end;
  gap: 0.52rem;
}

.tm-post__priceNow {
  font-size: 1.52rem;
  font-weight: 900;
  letter-spacing: -0.02em;
  color: #f8fafc;
}

.tm-post__priceWas {
  font-size: 0.96rem;
  opacity: 0.62;
  text-decoration-thickness: 2px;
}

.tm-post__discount {
  font-size: 1.02rem;
  font-weight: 850;
  color: #fb7185;
}

.tm-post__commission {
  font-size: 1.02rem;
  font-weight: 850;
  color: #4ade80;
}

.tm-post__chips {
  gap: 0.48rem;
}

.tm-post__statsBar {
  gap: 0.48rem;
}

.tm-post__statPill {
  border: 1px solid rgba(148, 163, 184, 0.12);
  background: rgba(15, 23, 42, 0.78);
  box-shadow: 0 8px 18px rgba(2, 6, 23, 0.18);
}

.tm-post__actionBtn {
  min-height: 48px;
  font-weight: 800;
}

.tm-post__actionBtn--money {
  border-color: rgba(74, 222, 128, 0.26);
  background:
    linear-gradient(180deg, rgba(74, 222, 128, 0.12), rgba(20, 83, 45, 0.18)),
    rgba(15, 23, 42, 0.94);
  color: #dcfce7;
}

.tm-post__actionBtn--primary {
  background:
    linear-gradient(135deg, rgba(56, 189, 248, 0.26), rgba(37, 99, 235, 0.32)),
    rgba(15, 23, 42, 0.98);
  border-color: rgba(34, 211, 238, 0.34);
  box-shadow: 0 12px 28px rgba(34, 211, 238, 0.14);
}

.tm-post__actionBtn--share {
  border-color: rgba(244, 114, 182, 0.22);
  background:
    linear-gradient(180deg, rgba(244, 114, 182, 0.1), rgba(91, 33, 182, 0.12)),
    rgba(15, 23, 42, 0.94);
  color: #fce7f3;
}

.tm-post {
  border-radius: 20px;
  border: 1px solid rgba(96, 165, 250, 0.09);
  background: rgba(8, 16, 36, 0.54);
  padding: 0.9rem 0.9rem 0.85rem;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.02);
}

.tm-post--empty {
  background:
    radial-gradient(circle at 0 0, rgba(56, 189, 248, 0.1), transparent 48%),
    rgba(15, 23, 42, 0.82);
}

.tm-post__head {
  display: grid;
  grid-template-columns: 46px minmax(0, 1fr) auto;
  gap: 0.75rem;
  align-items: center;
}

.tm-post__meta {
  min-width: 0;
}

.tm-post__meta strong {
  display: block;
  color: #f8fafc;
  margin-bottom: 0.16rem;
}

.tm-post__meta span {
  display: block;
  color: #94a3b8;
  font-size: 0.78rem;
}

.tm-post__body {
  margin-top: 0.85rem;
}

.tm-post__text {
  margin: 0 0 0.7rem;
  color: #dbeafe;
  line-height: 1.6;
  word-break: break-word;
}

.tm-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 88px;
  padding: 0.3rem 0.58rem;
  border-radius: 999px;
  font-size: 0.73rem;
  font-weight: 700;
  border: 1px solid transparent;
  white-space: nowrap;
}

.tm-tag-click {
  background: rgba(59, 130, 246, 0.16);
  color: #bfdbfe;
  border-color: rgba(59, 130, 246, 0.38);
}

.tm-tag-registration {
  background: rgba(34, 197, 94, 0.16);
  color: #bbf7d0;
  border-color: rgba(34, 197, 94, 0.38);
}

.tm-tag-commission {
  background: rgba(250, 204, 21, 0.14);
  color: #fde68a;
  border-color: rgba(250, 204, 21, 0.34);
}

.tm-btn {
  border-radius: 999px;
  padding: 0.5rem 1rem;
  border: 1px solid transparent;
  font-size: 0.84rem;
  font-weight: 650;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.38rem;
  transition:
    transform 0.18s ease,
    border-color 0.18s ease,
    background 0.18s ease,
    color 0.18s ease,
    box-shadow 0.18s ease;
}

.tm-btn:hover {
  transform: translateY(-1px);
}

.tm-btn-secondary {
  background: rgba(15, 23, 42, 0.92);
  color: #e5e7eb;
  border-color: rgba(148, 163, 184, 0.38);
}

.tm-btn-secondary:hover {
  border-color: rgba(56, 189, 248, 0.64);
  color: #e0f2fe;
  box-shadow: 0 12px 26px rgba(2, 6, 23, 0.45);
}

.tm-btn-ghost {
  background: rgba(15, 23, 42, 0.45);
  border-color: rgba(148, 163, 184, 0.3);
  color: #e5e7eb;
}

.tm-btn-ghost:hover {
  border-color: rgba(34, 197, 94, 0.55);
  color: #dcfce7;
  background: rgba(15, 23, 42, 0.78);
}

.tm-btn-sm {
  padding: 0.38rem 0.82rem;
  font-size: 0.78rem;
}

.tm-footer {
  display: none;
}

.tm-footer-inner {
  width: min(1400px, calc(100% - 28px));
  margin: 0 auto;
  padding: 1rem 0 1.3rem;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  color: #94a3b8;
  font-size: 0.82rem;
}

.tm-footer-links {
  display: flex;
  gap: 0.9rem;
  flex-wrap: wrap;
}

.tm-footer-links a {
  color: #cbd5f5;
  text-decoration: none;
}

.tm-footer-links a:hover {
  color: #ffffff;
}

@media (max-width: 1280px) {
  .tm-main {
    grid-template-columns: 230px minmax(0, 760px) 230px;
  }
}

@media (max-width: 1100px) {
  .tm-header-inner {
    grid-template-columns: 1fr;
  }

  .tm-nav {
    justify-content: flex-start;
  }

  .tm-main {
    grid-template-columns: minmax(0, 1fr) minmax(280px, 340px);
  }

  .tm-side-left {
    grid-column: 1 / 2;
  }

  .tm-center {
    grid-column: 1 / 2;
  }

  .tm-side-right {
    grid-column: 2 / 3;
  }

  .tm-hero-card {
    grid-template-columns: 1fr;
  }

  .tm-side-sticky {
    position: static;
  }
}

@media (max-width: 900px) {
  .tm-main {
    grid-template-columns: minmax(0, 1fr);
  }

  .tm-side-left,
  .tm-center,
  .tm-side-right {
    grid-column: 1 / -1;
  }

  .tm-affiliate-main,
  .tm-stats-grid,
  .tm-summary-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 780px) {
  .tm-header-inner,
  .tm-main,
  .tm-footer-inner {
    width: min(100%, calc(100% - 20px));
  }

  .tm-main {
    padding: 0.85rem 0 2.4rem;
  }

  .tm-nav {
    gap: 0.35rem;
  }

  .tm-nav-link,
  .tm-account-pill {
    font-size: 0.76rem;
  }

  .tm-hero-copy h1 {
    font-size: 1.45rem;
  }

  .tm-affiliate-main,
  .tm-stats-grid,
  .tm-summary-strip {
    grid-template-columns: 1fr;
  }

  .tm-post__head {
    grid-template-columns: 46px minmax(0, 1fr);
  }

  .tm-post__head .tm-tag {
    grid-column: 2 / 3;
    justify-self: start;
  }

  .tm-affiliate-actions,
  .tm-card-head--row {
    align-items: flex-start;
  }

  .tm-affiliate-actions {
    flex-direction: column;
  }
}

.tm-aff-nav-card {
  position: sticky;
  top: 88px;
  padding: 0.05rem;
  overflow: visible;
  background: transparent;
  border: 0;
  box-shadow: none;
  backdrop-filter: none;
}

.tm-aff-nav-title {
  margin: 0.35rem 0 0;
  font-size: 1.18rem;
  line-height: 1.2;
  color: #f8fafc;
}

.tm-aff-nav-list {
  display: grid;
  gap: 0.72rem;
  margin-top: 1.15rem;
}

.tm-aff-nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.82rem 0.95rem;
  border-radius: 18px;
  background: rgba(15, 23, 42, 0.48);
  border: 1px solid rgba(148, 163, 184, 0.14);
  color: #e5eefb;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

.tm-aff-nav-item span {
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  font-size: 1rem;
  background: rgba(255, 255, 255, 0.08);
}

.tm-aff-nav-item strong {
  font-size: 0.92rem;
  letter-spacing: 0.01em;
}

.tm-aff-quick-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1rem;
}

.tm-aff-social-intro {
  padding: 1.2rem 1.2rem 1.1rem;
  background:
    radial-gradient(
      circle at top left,
      rgba(56, 189, 248, 0.2),
      transparent 30%
    ),
    radial-gradient(
      circle at top right,
      rgba(34, 197, 94, 0.18),
      transparent 34%
    ),
    rgba(15, 23, 42, 0.78);
}

.tm-aff-social-intro__title {
  margin: 0.2rem 0 0;
  font-size: clamp(1.45rem, 2vw, 2rem);
  line-height: 1.1;
  color: #f8fafc;
}

.tm-aff-social-intro__text {
  margin: 0.8rem 0 0;
  max-width: 62ch;
  color: #cbd5e1;
  line-height: 1.65;
}

.tm-aff-social-intro__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: 1rem;
}
@media (max-width: 1100px) {
  .tm-main {
    grid-template-columns: minmax(0, 1fr);
  }

  .tm-side-left,
  .tm-center {
    grid-column: 1 / -1;
  }

  .tm-aff-nav-card {
    position: static;
  }
}
@media (max-width: 780px) {
  .tm-aff-nav-item {
    padding: 0.75rem 0.85rem;
  }

  .tm-aff-nav-title {
    font-size: 1.06rem;
  }

  .tm-aff-social-intro__title {
    font-size: 1.34rem;
  }
}

.tm-aff-rail {
  display: flex;
  flex-direction: column;
  gap: 0.72rem;
}

.tm-aff-rail-item {
  appearance: none;
  border: 1px solid rgba(148, 163, 184, 0.14);
  background: rgba(15, 23, 42, 0.42);
  color: #e6eef8;
  border-radius: 22px;
  padding: 0.85rem 0.45rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.42rem;
  cursor: pointer;
  transition:
    transform 0.18s ease,
    border-color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease;
}

.tm-aff-rail-item:hover,
.tm-aff-rail-item.is-active {
  transform: translateY(-1px);
  border-color: rgba(56, 189, 248, 0.4);
  background: rgba(30, 41, 59, 0.7);
  box-shadow: 0 12px 24px rgba(2, 6, 23, 0.28);
}

.tm-aff-rail-emoji {
  width: 40px;
  height: 40px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  font-size: 1.05rem;
}

.tm-aff-rail-label {
  font-size: 0.74rem;
  font-weight: 700;
  line-height: 1.05;
  text-align: center;
}

.tm-affiliate-mini {
  display: none;
}

.tm-affiliate-mini__left,
.tm-affiliate-mini__right {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.tm-aff-mini-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.42rem 0.72rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.22);
  color: #f8fafc;
  font-size: 0.8rem;
  font-weight: 700;
}

.tm-aff-mini-code {
  padding: 0.44rem 0.72rem;
  border-radius: 999px;
  background: rgba(2, 6, 23, 0.82);
  border: 1px dashed rgba(148, 163, 184, 0.32);
  color: #e2e8f0;
  font-size: 0.82rem;
}

.tm-composer-head--social {
  align-items: center;
}

.tm-composer-head--social .tm-composer-meta p {
  display: none;
}

.tm-composer-input--social {
  min-height: 78px;
  border-radius: 20px;
  background: rgba(7, 14, 31, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.12);
}

.tm-composer-input--social strong {
  font-size: 1rem;
}

.tm-composer-input--social p {
  margin-top: 0.45rem;
  color: #cbd5e1;
}

.tm-feed-card > .tm-card-head p {
  display: none;
}

@media (max-width: 1100px) {
  .tm-main {
    grid-template-columns: 1fr;
  }

  .tm-side-left,
  .tm-center {
    grid-column: 1 / -1;
  }

  .tm-aff-nav-card {
    position: static;
    padding: 0.8rem;
  }

  .tm-aff-rail {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .tm-aff-rail-item {
    flex-direction: row;
    justify-content: center;
    padding: 0.72rem 0.6rem;
  }

  .tm-aff-rail-label {
    text-align: left;
  }
}

@media (max-width: 780px) {
  .tm-affiliate-mini {
    flex-direction: column;
    align-items: flex-start;
  }

  .tm-aff-rail {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.tm-header-inner {
  width: min(1500px, calc(100% - 32px));
}

.tm-side-left {
  width: 96px;
}

.tm-center {
  width: min(100%, 760px);
}

.tm-aff-rail {
  gap: 0.62rem;
}

.tm-aff-rail-item {
  min-height: 86px;
  border-radius: 24px;
  padding: 0.72rem 0.35rem;
  border: 1px solid rgba(96, 165, 250, 0.16);
  background: linear-gradient(
    180deg,
    rgba(10, 19, 43, 0.86),
    rgba(8, 16, 36, 0.74)
  );
  box-shadow:
    0 10px 24px rgba(2, 6, 23, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.03);
}

.tm-aff-rail-item:hover,
.tm-aff-rail-item.is-active {
  transform: translateY(-1px);
  border-color: rgba(56, 189, 248, 0.38);
  background: linear-gradient(
    180deg,
    rgba(16, 29, 60, 0.96),
    rgba(11, 21, 44, 0.86)
  );
  box-shadow:
    0 14px 28px rgba(2, 6, 23, 0.26),
    0 0 0 1px rgba(56, 189, 248, 0.08) inset;
}

.tm-aff-rail-emoji {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.06);
}

.tm-aff-rail-label {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.01em;
}

.tm-affiliate-mini__left,
.tm-affiliate-mini__right {
  gap: 0.45rem;
}

.tm-aff-mini-chip,
.tm-aff-mini-code,
.tm-inline-pill {
  min-height: 34px;
}

.tm-composer-card {
  padding-top: 0.35rem;
  border-radius: 26px;
  border: 1px solid rgba(96, 165, 250, 0.1);
  background: linear-gradient(
    180deg,
    rgba(6, 12, 29, 0.82),
    rgba(7, 15, 34, 0.72)
  );
  box-shadow:
    0 14px 36px rgba(2, 6, 23, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.025);
}

.tm-composer-head {
  padding-bottom: 0.45rem;
}

.tm-composer-avatar {
  width: 44px;
  height: 44px;
  font-size: 1rem;
}

.tm-composer-meta h2 {
  font-size: 1.02rem;
}

.tm-composer-body {
  gap: 0.78rem;
}

.tm-composer-tools {
  gap: 0.42rem;
}

.tm-feed-card {
  padding-top: 0.7rem;
}

.tm-feed-card > .tm-card-head {
  margin-bottom: 0.35rem;
}

.tm-feed-card > .tm-card-head h2 {
  font-size: 1.02rem;
}

.tm-feed-list {
  gap: 0.78rem;
}

.tm-post__meta strong {
  font-size: 0.98rem;
}

.tm-post__meta span {
  font-size: 0.8rem;
}

.tm-post__text {
  color: #dbe7f7;
  line-height: 1.55;
}

.tm-chip {
  background: rgba(10, 19, 43, 0.72);
  border-color: rgba(148, 163, 184, 0.16);
}

@media (max-width: 1100px) {
  .tm-main {
    grid-template-columns: 1fr;
    width: min(100%, calc(100% - 20px));
    justify-content: stretch;
  }

  .tm-side-left,
  .tm-center {
    width: 100%;
  }

  .tm-aff-nav-card {
    padding: 0;
  }

  .tm-aff-rail {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .tm-aff-rail-item {
    min-height: 64px;
    flex-direction: row;
    justify-content: center;
    gap: 0.55rem;
  }

  .tm-aff-rail-label {
    text-align: left;
  }
}

@media (max-width: 780px) {
  .tm-aff-rail {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .tm-affiliate-mini {
    flex-direction: column;
    align-items: flex-start;
  }
}

.tm-header-inner {
  width: min(1560px, calc(100% - 36px));
}

.tm-side-left {
  width: 92px;
}

.tm-center {
  width: min(100%, 880px);
}

.tm-aff-rail {
  gap: 0.56rem;
}

.tm-aff-rail-item {
  min-height: 82px;
  border-radius: 22px;
  padding: 0.68rem 0.28rem;
  border: 1px solid rgba(96, 165, 250, 0.12);
  background: linear-gradient(
    180deg,
    rgba(10, 18, 40, 0.72),
    rgba(8, 16, 36, 0.56)
  );
  box-shadow:
    0 8px 20px rgba(2, 6, 23, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.02);
}

.tm-aff-rail-item:hover,
.tm-aff-rail-item.is-active {
  border-color: rgba(56, 189, 248, 0.28);
  background: linear-gradient(
    180deg,
    rgba(14, 25, 52, 0.84),
    rgba(10, 19, 42, 0.7)
  );
  box-shadow:
    0 10px 24px rgba(2, 6, 23, 0.18),
    0 0 0 1px rgba(56, 189, 248, 0.05) inset;
}

.tm-composer-head {
  padding-bottom: 0.3rem;
}

.tm-composer-meta h2,
.tm-feed-card > .tm-card-head h2 {
  font-size: 0.98rem;
}

.tm-composer-avatar,
.tm-post__avatar {
  width: 42px;
  height: 42px;
}

.tm-composer-input--social {
  min-height: 72px;
  padding: 0.78rem 0.82rem;
  border-radius: 18px;
  background: rgba(7, 14, 31, 0.56);
  border: 1px solid rgba(148, 163, 184, 0.1);
}

.tm-composer-tools,
.tm-post__chips {
  gap: 0.38rem;
}

.tm-chip {
  background: rgba(10, 19, 43, 0.5);
  border-color: rgba(148, 163, 184, 0.12);
}

.tm-feed-list {
  gap: 0.68rem;
}

.tm-post__text {
  color: #e2e8f0;
  line-height: 1.5;
}

.tm-post__meta strong {
  font-size: 0.95rem;
}

.tm-post__meta span {
  font-size: 0.78rem;
  color: #94a3b8;
}

@media (max-width: 1100px) {
  .tm-main {
    grid-template-columns: 1fr;
    width: min(100%, calc(100% - 20px));
  }

  .tm-side-left,
  .tm-center {
    width: 100%;
  }

  .tm-aff-nav-card {
    padding: 0;
  }

  .tm-aff-rail {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .tm-aff-rail-item {
    min-height: 62px;
    flex-direction: row;
    justify-content: center;
    gap: 0.5rem;
  }

  .tm-aff-rail-label {
    text-align: left;
  }
}

@media (max-width: 780px) {
  .tm-aff-rail {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
/* TM_AFF_CSS_CLEAN_FINAL_V1 */
.tm-center,
.tm-feed-card,
.tm-feed-list,
.tm-post,
.tm-post--empty,
.tm-post__body,
.tm-post__meta,
.tm-post__chips,
.tm-post__statsBar,
.tm-post__actions,
.tm-commercial-grid,
.tm-commercial-field,
.tm-commercial-input,
.tm-feed-search__input,
.tm-feed-select {
  min-width: 0;
}

.tm-center {
  width: 100%;
  max-width: 100%;
}

.tm-feed-card {
  width: 100%;
  max-width: 100%;
}

.tm-feed-toolbar {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) repeat(2, minmax(160px, 220px));
  gap: 0.8rem;
  align-items: center;
}

.tm-feed-search {
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0.78rem 0.95rem;
  border-radius: 24px;
}

.tm-feed-filters {
  display: contents;
}

.tm-feed-select {
  width: 100%;
  min-width: 0;
  min-height: 52px;
}

.tm-post--empty {
  padding: 1rem 1rem 0.95rem;
}

.tm-post__media {
  width: 100%;
}

.tm-post__mediaImg {
  width: 100%;
  height: 100%;
  display: block;
}

.tm-post__actions {
  width: 100%;
  flex-wrap: wrap;
}

.tm-post__actionBtn {
  min-height: 44px;
}

.tm-composer-modal {
  padding: 76px 16px 18px;
  align-items: flex-start;
}

.tm-composer-modal__dialog {
  width: min(960px, 100%);
  max-height: calc(100vh - 92px);
  overflow: auto;
}

.tm-composer-card--modal {
  width: 100%;
}

@media (max-width: 1100px) {
  .tm-main {
    width: min(100%, calc(100% - 18px));
    grid-template-columns: 1fr;
  }

  .tm-side-left,
  .tm-center {
    width: 100%;
    max-width: 100%;
    grid-column: 1 / -1;
  }

  .tm-aff-nav-card {
    position: static;
    top: auto;
  }

  .tm-aff-rail {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.6rem;
  }

  .tm-aff-rail-item {
    min-height: 64px;
    flex-direction: row;
    justify-content: center;
    padding: 0.68rem 0.55rem;
    gap: 0.5rem;
  }

  .tm-aff-rail-label {
    text-align: left;
  }

  .tm-feed-toolbar {
    grid-template-columns: 1fr;
    align-items: stretch;
  }

  .tm-feed-filters {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .tm-post__actionBtn {
    flex: 1 1 220px;
    justify-content: center;
  }
}

@media (max-width: 780px) {
  .tm-header-inner,
  .tm-main {
    width: min(100%, calc(100% - 14px));
  }

  .tm-main {
    padding: 0.65rem 0 1.35rem;
  }

  .tm-aff-rail {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .tm-aff-rail-item {
    min-height: 58px;
    border-radius: 18px;
    padding: 0.62rem 0.45rem;
  }

  .tm-aff-rail-emoji {
    width: 36px;
    height: 36px;
  }

  .tm-aff-rail-label {
    font-size: 0.72rem;
  }

  .tm-feed-search {
    padding: 0.72rem 0.85rem;
    border-radius: 20px;
  }

  .tm-feed-filters {
    grid-template-columns: 1fr;
  }

  .tm-post {
    width: 100%;
    max-width: 100%;
    padding: 0.78rem;
    border-radius: 18px;
  }

  .tm-post__head {
    grid-template-columns: 42px minmax(0, 1fr);
    align-items: start;
  }

  .tm-post__headBadges {
    grid-column: 1 / -1;
    margin-left: 0;
    margin-top: 0.5rem;
  }

  .tm-post__media,
  .tm-post__mediaImg,
  .tm-post__mediaFallback {
    min-height: 180px;
  }

  .tm-post__titleRow {
    flex-direction: column;
    align-items: flex-start;
  }

  .tm-post__priceRow,
  .tm-post__chips,
  .tm-post__statsBar,
  .tm-post__actions {
    gap: 0.42rem;
  }

  .tm-feed-more {
    flex-direction: column;
    align-items: stretch;
  }

  .tm-feed-more__btn {
    width: 100%;
  }
  .tm-brand-chip {
    width: 100%;
    justify-content: flex-start;
  }

  .tm-post__brandLockup {
    align-items: flex-start;
  }

  .tm-post__media {
    min-height: 210px;
  }

  .tm-post__mediaImg {
    min-height: 210px;
  }

  .tm-post__actionBtn {
    width: 100%;
    flex: 1 1 100%;
  }

  .tm-composer-modal {
    padding: 66px 10px 12px;
  }

  .tm-composer-modal__dialog {
    width: 100%;
    max-height: calc(100vh - 78px);
    border-radius: 18px;
  }

  .tm-commercial-grid {
    grid-template-columns: 1fr;
  }

  .tm-commercial-input {
    padding: 0.74rem 0.8rem;
  }
}

@media (max-width: 520px) {
  .tm-header-inner,
  .tm-main {
    width: min(100%, calc(100% - 10px));
  }

  .tm-aff-rail {
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }

  .tm-aff-rail-item {
    min-height: 54px;
    padding: 0.56rem 0.4rem;
  }

  .tm-aff-rail-emoji {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    font-size: 0.92rem;
  }

  .tm-post {
    padding: 0.7rem;
  }

  .tm-post__media,
  .tm-post__mediaImg,
  .tm-post__mediaFallback {
    min-height: 152px;
  }

  .tm-composer-close {
    width: 38px;
    height: 38px;
  }
}
/* /TM_AFF_CSS_CLEAN_FINAL_V1 */
/* TM_AFF_BRAND_REAL_LOGO_OVERRIDES_V2 */
.tm-brand-bar {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
  margin: 0.85rem 0 0.25rem;
}

.tm-brand-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.62rem;
  min-height: 44px;
  padding: 0.38rem 0.7rem 0.38rem 0.42rem;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  background: rgba(15, 23, 42, 0.72);
  color: #e5eefc;
  cursor: pointer;
}

.tm-brand-chip--active {
  border-color: rgba(34, 211, 238, 0.34);
  box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.12) inset;
  background: rgba(8, 15, 32, 0.94);
}

.tm-brand-chip__logoWrap {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  overflow: hidden;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}

.tm-brand-chip__logoWrap--all {
  background: rgba(15, 23, 42, 0.98);
}

.tm-brand-chip__logoImg {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #fff;
}

.tm-brand-chip__logoFallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #0f172a;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.04em;
  width: 100%;
  height: 100%;
}

.tm-brand-chip__logoWrap--all .tm-brand-chip__logoFallback {
  color: #f8fafc;
}

.tm-brand-chip__logoFallback--hidden,
.tm-post__mediaBrandFallback--hidden,
.tm-post__brandLogoFallback--hidden {
  display: none;
}

.tm-brand-chip__text {
  display: inline-flex;
  align-items: center;
  line-height: 1;
}

.tm-brand-chip__text strong {
  font-size: 0.88rem;
  font-weight: 800;
  color: #f8fafc;
}

@media (max-width: 780px) {
  .tm-brand-bar {
    gap: 0.45rem;
  }

  .tm-brand-chip {
    min-height: 40px;
    padding: 0.32rem 0.62rem 0.32rem 0.38rem;
  }

  .tm-brand-chip__logoWrap {
    width: 30px;
    height: 30px;
  }
}
/* /TM_AFF_BRAND_REAL_LOGO_OVERRIDES_V2 */

/* TM_AFF_CARD_FINAL_LAYOUT_V1 */
.tm-center {
  width: min(100%, 760px) !important;
  max-width: 760px !important;
  margin: 0 auto !important;
}

.tm-feed-card {
  width: 100% !important;
  max-width: 760px !important;
  margin: 0 auto !important;
}

.tm-feed-list {
  gap: 0.85rem !important;
}

.tm-post.tm-post--commercial {
  width: 100% !important;
  max-width: 680px !important;
  margin: 0 auto !important;
  overflow: hidden !important;
}

.tm-post__head.tm-post__head--socialCard {
  display: flex !important;
  grid-template-columns: none !important;
  align-items: flex-start !important;
  justify-content: space-between !important;
  gap: 0.75rem !important;
}

.tm-post__authorBlock {
  display: flex !important;
  align-items: center !important;
  gap: 0.75rem !important;
  min-width: 0 !important;
  flex: 1 1 auto !important;
}

.tm-post__authorAvatarWrap {
  flex: 0 0 auto !important;
}

.tm-post__authorAvatarImg {
  width: 48px !important;
  height: 48px !important;
  border-radius: 999px !important;
  object-fit: cover !important;
  display: block !important;
  border: 1px solid rgba(148, 163, 184, 0.18) !important;
  box-shadow: 0 8px 18px rgba(2, 6, 23, 0.22) !important;
}

.tm-post__meta.tm-post__meta--social {
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  min-width: 0 !important;
  flex: 1 1 auto !important;
}

.tm-post__authorLine,
.tm-post__handleLine,
.tm-post__subLine {
  display: block !important;
  min-width: 0 !important;
  word-break: break-word !important;
  line-height: 1.2 !important;
}

.tm-post__headBadges {
  display: flex !important;
  align-items: center !important;
  gap: 0.45rem !important;
  flex-wrap: wrap !important;
  margin-left: auto !important;
  align-self: flex-start !important;
}

.tm-post__media {
  position: relative !important;
  margin-top: 0.8rem !important;
  min-height: 220px !important;
  border-radius: 20px !important;
  overflow: hidden !important;
  border: 1px solid rgba(148, 163, 184, 0.12) !important;
  background: rgba(15, 23, 42, 0.72) !important;
}

.tm-post__media--empty {
  display: grid !important;
  place-items: center !important;
}

.tm-post__mediaImg {
  display: block !important;
  width: 100% !important;
  height: 100% !important;
  min-height: 220px !important;
  object-fit: cover !important;
}

.tm-post__mediaFallback {
  min-height: 220px !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 0.45rem !important;
  color: #dbeafe !important;
  text-align: center !important;
  padding: 1rem !important;
}

.tm-post__mediaFallbackIcon {
  font-size: 2rem !important;
}

.tm-post__mediaBadges {
  position: absolute !important;
  left: 0.9rem !important;
  right: 0.9rem !important;
  top: 0.9rem !important;
  display: flex !important;
  justify-content: space-between !important;
  gap: 0.5rem !important;
  flex-wrap: wrap !important;
}

.tm-post__mediaBadge {
  display: inline-flex !important;
  align-items: center !important;
  border-radius: 999px !important;
  padding: 0.34rem 0.62rem !important;
  background: rgba(8, 15, 32, 0.88) !important;
  color: #fff !important;
  font-size: 0.78rem !important;
  font-weight: 800 !important;
}

.tm-post__mediaBadge--hot {
  background: linear-gradient(
    180deg,
    rgba(220, 38, 38, 0.95),
    rgba(234, 88, 12, 0.95)
  ) !important;
}

.tm-post__titleRow {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 0.75rem !important;
  flex-wrap: wrap !important;
  margin-bottom: 0.45rem !important;
}

.tm-post__titleText {
  color: #f8fafc !important;
  font-size: 1rem !important;
}

.tm-post__merchantDomain {
  color: rgba(191, 219, 254, 0.72) !important;
  font-size: 0.82rem !important;
}

.tm-post__priceRow {
  display: flex !important;
  align-items: center !important;
  gap: 0.55rem !important;
  flex-wrap: wrap !important;
  margin: 0.7rem 0 0.8rem !important;
}

.tm-post__priceNow {
  color: #f8fafc !important;
  font-size: 1.05rem !important;
}

.tm-post__priceWas {
  color: rgba(191, 219, 254, 0.55) !important;
  text-decoration: line-through !important;
}

.tm-post__discount {
  color: #fca5a5 !important;
  font-weight: 800 !important;
}

.tm-post__commission {
  color: #86efac !important;
  font-weight: 700 !important;
}

.tm-post__statsBar,
.tm-post__chips,
.tm-post__actions {
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 0.5rem !important;
}

@media (max-width: 780px) {
  .tm-post__head.tm-post__head--socialCard {
    flex-direction: column !important;
    align-items: stretch !important;
  }

  .tm-post__headBadges {
    margin-left: 0 !important;
    margin-top: 0.45rem !important;
  }

  .tm-post__media,
  .tm-post__mediaImg,
  .tm-post__mediaFallback {
    min-height: 180px !important;
  }

  .tm-post__titleRow {
    flex-direction: column !important;
    align-items: flex-start !important;
  }
}
/* /TM_AFF_CARD_FINAL_LAYOUT_V1 */
</style>
