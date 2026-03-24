<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { ModeKey, ZoneKey } from '$lib/constants.js';
  import { ZONES } from '$lib/constants.js';
  import { modeStates } from '$lib/state.svelte.js';
  import type { LottieInstance } from '$lib/types.js';

  interface Props {
    modeKey: ModeKey;
    platform: 'android' | 'ios';
  }
  let { modeKey, platform }: Props = $props();

  const s = $derived(modeStates[modeKey]);
  const ios = $derived(platform === 'ios');

  const svgSignal = `<svg viewBox="0 0 14 14" fill="currentColor"><rect x="0" y="10" width="2.5" height="4" rx=".5"/><rect x="3.5" y="7" width="2.5" height="7" rx=".5"/><rect x="7" y="4" width="2.5" height="10" rx=".5"/><rect x="10.5" y="0" width="2.5" height="14" rx=".5"/></svg>`;
  const svgWifi  = `<svg viewBox="0 0 17 14" fill="currentColor"><circle cx="8.5" cy="12.5" r="1.5"/><path d="M4.54 9.46a5.5 5.5 0 017.92 0l-1.1 1.08a3.8 3.8 0 00-5.72 0L4.54 9.46z"/><path d="M1.88 6.8a9.2 9.2 0 0113.24 0l-1.1 1.08a7.5 7.5 0 00-11.04 0L1.88 6.8z"/></svg>`;
  const svgBat   = `<svg viewBox="0 0 8 15" fill="currentColor"><rect x="2" y="0" width="4" height="1.5" rx=".5"/><rect x=".5" y="1.5" width="7" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width=".8"/><rect x="1.5" y="3" width="5" height="10" rx=".8"/></svg>`;

  const navAndroid = [
    { lbl: 'Home',     icon: 'home.svg',           active: true },
    { lbl: 'Bookings', icon: 'list.svg',            active: false },
    { lbl: 'Help',     icon: 'help_outline.svg',    active: false },
    { lbl: 'Account',  icon: 'account_circle.svg',  active: false },
  ];
  const navIos = [
    { lbl: 'Home',     icon: 'home.svg',           active: true },
    { lbl: 'Bookings', icon: 'list.svg',            active: false },
    { lbl: 'Offers',   icon: 'help_outline.svg',    active: false },
    { lbl: 'Help',     icon: 'help_outline.svg',    active: false },
    { lbl: 'Account',  icon: 'account_circle.svg',  active: false },
  ];
  const navItems = $derived(ios ? navIos : navAndroid);

  const lottieInstances: Record<ZoneKey, LottieInstance> = { top: null, center: null, bottom: null };
  const containers: Record<ZoneKey, HTMLElement | null> = { top: null, center: null, bottom: null };

  async function renderLottie(zone: ZoneKey) {
    if (lottieInstances[zone]) {
      lottieInstances[zone]!.destroy();
      lottieInstances[zone] = null;
    }
    const container = containers[zone];
    if (!container) return;
    container.innerHTML = '';
    const json = modeStates[modeKey][zone].json;
    if (!json) { container.classList.remove('active'); return; }
    container.classList.add('active');
    const lottie = (await import('lottie-web')).default;
    lottieInstances[zone] = lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: json,
      rendererSettings: { preserveAspectRatio: 'xMidYMid slice' }
    });
  }

  $effect(() => { const _ = s.top.json;    renderLottie('top'); });
  $effect(() => { const _ = s.center.json; renderLottie('center'); });
  $effect(() => { const _ = s.bottom.json; renderLottie('bottom'); });

  onDestroy(() => {
    ZONES.forEach(zone => {
      if (lottieInstances[zone]) { lottieInstances[zone]!.destroy(); }
    });
  });
</script>

<div class="phone-frame" class:ios>
  <div class="phone-screen">
    <div class="ph-top-bg" style="background-color: {s.topColor}"></div>

    {#if ios}
      <div class="phone-notch"></div>
    {/if}

    <div class="ph-status">
      <span class="ph-status-time">{ios ? '9:41' : '9:30'}</span>
      {#if !ios}<div class="ph-status-camera"></div>{/if}
      <span class="ph-status-r">{@html svgSignal}{@html svgWifi}{@html svgBat}</span>
    </div>

    <div class="ph-tabs">
      <div class="ph-tab"><div class="ph-tab-icon"><img src="Logo=redBus.svg" alt="redBus"></div><span class="ph-tab-lbl">Bus Tickets</span></div>
      <div class="ph-tab"><div class="ph-tab-icon"><img src="Logo=rail.svg" alt="redRail"></div><span class="ph-tab-lbl">Train Tickets</span></div>
      <div class="ph-tab"><div class="ph-tab-icon"><img src="Hotel%20LOB%20Icon%20(4)%201.svg" alt="Hotels"></div><span class="ph-tab-lbl">Hotels</span></div>
      <div class="ph-tab"><div class="ph-tab-icon"><img src="Logo%20Master.svg" alt="Metro"></div><span class="ph-tab-lbl">Metro Tickets</span></div>
      {#if ios}
        <div class="ph-tab"><div class="ph-tab-icon"><img src="Logo%20Master.svg" alt="Auto"></div><span class="ph-tab-lbl">Auto / Cab</span></div>
      {/if}
    </div>

    <div class="ph-content">
      <div class="ph-layers">
        <div class="zone zone-top">
          <div class="lottie-bg" bind:this={containers.top}></div>
        </div>
        <div class="grad-strip" style="background: linear-gradient(to bottom, {s.gradient1.start}, {s.gradient1.end})"></div>
        <div class="zone zone-center">
          <div class="lottie-bg" bind:this={containers.center}></div>
        </div>
        <div class="zone zone-bottom">
          <div class="lottie-bg" bind:this={containers.bottom}></div>
        </div>

        <div class="ph-ui">
          <div class="ph-title">Bus Tickets</div>
          <div class="ph-search-card">
            <div class="ph-field">
              <div class="ph-field-icon"><img src="directions_bus.svg" alt=""></div>
              <div class="ph-field-text">
                <div class="ph-field-label">From</div>
                <div class="ph-field-value">Bangalore</div>
              </div>
            </div>
            <div class="ph-divider"></div>
            <div class="ph-field">
              <div class="ph-field-icon"><img src="directions_bus.svg" alt=""></div>
              <div class="ph-field-text">
                <div class="ph-field-label">To</div>
                <div class="ph-field-value">Chennai</div>
              </div>
            </div>
            <div class="ph-swap">
              <div class="ph-swap-inner"><img src="swap_vert.svg" alt="swap"></div>
            </div>
            <div class="ph-divider"></div>
            <div class="ph-date-row">
              <div class="ph-date-left">
                <div class="ph-field-icon"><img src="calendar_month.svg" alt=""></div>
                <div class="ph-field-text">
                  <div class="ph-field-label">{ios ? 'Date of journey' : 'Date of Journey'}</div>
                  <div class="ph-field-value">
                    {#if ios}Wed <b>26-Sep</b>{:else}<span style="font-weight:400">Sun</span> 10-Mar{/if}
                  </div>
                </div>
              </div>
              <div class="ph-chips">
                <span class="ph-chip">Today</span>
                <span class="ph-chip">Tomorrow</span>
              </div>
            </div>
          </div>
          <div class="ph-women">
            <div class="ph-women-avatar"><img src="beauty%201.png" alt=""></div>
            <div class="ph-women-text">
              <div class="ph-women-title">{ios ? 'Booking for women' : 'Women mode on'}</div>
              <div class="ph-women-link">Know more</div>
            </div>
            <div class="ph-toggle"></div>
          </div>
          <div class="ph-search-btn"><span class="ph-search-icon"></span>Search buses</div>
        </div>
      </div>

      <div class="ph-content-fill">
        <div class="ph-upcoming">
          <div class="ph-upcoming-title">{ios ? 'Upcoming Trips' : 'Upcoming trips'}</div>
          <div class="ph-upcoming-cards">
            <div class="ph-upcoming-card">
              <div class="uc-header">
                <img class="uc-logo-img" src="Logo=redBus.svg" alt="redBus">
                <div class="uc-right">
                  <div class="uc-passengers"><span class="uc-ppl">👥</span> 3</div>
                  <span class="uc-badge">Partial CNF</span>
                </div>
              </div>
              <div class="uc-route">
                <span class="uc-city">Kottayam</span>
                <span class="uc-arrow">→</span>
                <span class="uc-city">Coimbatore Junc…</span>
              </div>
              <div class="uc-details">
                <span>8:00 PM</span>
                <span class="uc-dot"></span>
                <span>Mon 16 Jan</span>
                <span class="uc-dot"></span>
                <span>12378 Bhag…</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="ph-nav">
      {#each navItems as item}
        <div class="ph-nav-item" class:active={item.active} class:account={item.lbl === 'Account'}>
          <div class="ph-nav-icon"><img src={item.icon} alt={item.lbl}></div>
          <span>{item.lbl}</span>
        </div>
      {/each}
    </div>

    <div class="ph-home-bar"><div class="ph-pill"></div></div>
  </div>
</div>
