export type StudioSfxCategory =
  | 'alarms'
  | 'bells'
  | 'pings'
  | 'transitions'
  | 'impacts'
  | 'nature'
  | 'foley'
  | 'percussion'
  | 'tension'
  | 'acoustic'
  | 'shimmers'
  | 'breath';

export type StudioSfxMood =
  | 'calm'
  | 'dramatic'
  | 'reveal'
  | 'transition'
  | 'attention'
  | 'organic'
  | 'spiritual';

export const STUDIO_SFX_CATEGORIES: Array<{
  id: 'all' | StudioSfxCategory;
  label: string;
}> = [
  { id: 'all', label: 'Tous (180)' },
  { id: 'impacts', label: 'Impacts & Cinéma' },
  { id: 'transitions', label: 'Whooshes & Montées' },
  { id: 'nature', label: 'Nature & Éléments' },
  { id: 'foley', label: 'Bruits & Gestes' },
  { id: 'percussion', label: 'Percussions & Daf' },
  { id: 'tension', label: 'Tension & Battements' },
  { id: 'acoustic', label: 'Cordes & Bois' },
  { id: 'shimmers', label: 'Lumières & Éclats' },
  { id: 'breath', label: 'Souffles & Voix' },
  { id: 'bells', label: 'Cloches, Gongs & Bols' },
  { id: 'alarms', label: 'Sonnettes & Alarmes' },
  { id: 'pings', label: 'Pings & Focus' },
];

export interface StudioSfxPreset {
  id: StudioSfxId;
  label: string;
  category: StudioSfxCategory;
  description: string;
  durationSec: number;
  mood: StudioSfxMood;
  intensity: 1 | 2 | 3 | 4 | 5;
}

export type StudioSfxId =
  // Original 40 (preserved for backward compatibility)
  | 'sfx_vintage_alarm_bell'
  | 'sfx_desk_bell_double'
  | 'sfx_school_bell_ring'
  | 'sfx_urgent_clock_ring'
  | 'sfx_emergency_klaxon'
  | 'sfx_digital_beep_triple'
  | 'sfx_warning_siren_blip'
  | 'sfx_timer_buzzer'
  | 'sfx_crystal_bell'
  | 'sfx_brass_chime'
  | 'sfx_elevator_ding_dong'
  | 'sfx_triple_chime_up'
  | 'sfx_temple_gong_mini'
  | 'sfx_tubular_bell_hit'
  | 'sfx_glass_harp_ting'
  | 'sfx_wind_chime_sparkle'
  | 'sfx_sonar_ping'
  | 'sfx_notif_pop_bright'
  | 'sfx_radar_double_ping'
  | 'sfx_hud_lock_on'
  | 'sfx_glass_tap'
  | 'sfx_message_chime'
  | 'sfx_camera_focus_beep'
  | 'sfx_coin_spark'
  | 'sfx_whoosh_fast'
  | 'sfx_whoosh_cinema'
  | 'sfx_riser_tension'
  | 'sfx_swoosh_reverse'
  | 'sfx_electric_zap'
  | 'sfx_air_swipe_crisp'
  | 'sfx_vinyl_spin_up'
  | 'sfx_curtain_shimmer'
  | 'sfx_sub_drop_punch'
  | 'sfx_wood_knock_double'
  | 'sfx_rim_snap'
  | 'sfx_pop_bubble'
  | 'sfx_typewriter_ding'
  | 'sfx_dramatic_boom'
  | 'sfx_finger_snap'
  | 'sfx_attention_stinger'
  // Extra Alarms (4 -> 12 total)
  | 'sfx_alarm_brass_alert'
  | 'sfx_alarm_gentle_wake'
  | 'sfx_alarm_classic_blip'
  | 'sfx_alarm_soft_double_beep'
  // Extra Bells & Bowls (6 -> 14 total)
  | 'sfx_bell_tibetan_strike'
  | 'sfx_bell_singing_bowl_swell'
  | 'sfx_bell_bronze_gong_deep'
  | 'sfx_bell_cathedral_toll'
  | 'sfx_bell_zen_soft'
  | 'sfx_bell_handbell_single'
  // Extra Pings & UI (6 -> 14 total)
  | 'sfx_ping_wood_click'
  | 'sfx_ping_hover_tick'
  | 'sfx_ping_confirm_warm'
  | 'sfx_ping_toggle_switch'
  | 'sfx_ping_digital_glitch'
  | 'sfx_ping_scan_sweep'
  // Extra Impacts & Cinema (12 -> 20 total)
  | 'sfx_impact_taiko_boom'
  | 'sfx_impact_braam_low'
  | 'sfx_impact_cinema_slam'
  | 'sfx_impact_seismic_thud'
  | 'sfx_impact_anvil_ring'
  | 'sfx_impact_kettle_drum'
  | 'sfx_impact_muted_kick'
  | 'sfx_impact_thunderclap_hit'
  | 'sfx_impact_hollow_thump'
  | 'sfx_impact_whip_crack'
  | 'sfx_impact_reverse_boom'
  | 'sfx_impact_earth_tremor'
  // Extra Transitions / Whooshes (10 -> 18 total)
  | 'sfx_trans_soft_brush'
  | 'sfx_trans_deep_passby'
  | 'sfx_trans_jet_sweep'
  | 'sfx_trans_wind_tunnel'
  | 'sfx_trans_whip_pan'
  | 'sfx_trans_sweep_up_silk'
  | 'sfx_trans_dive_down'
  | 'sfx_trans_swirl_vortex'
  | 'sfx_trans_flutter_cut'
  | 'sfx_trans_ghost_drift'
  // Nature & Elements (18)
  | 'sfx_nat_water_drop'
  | 'sfx_nat_double_drip'
  | 'sfx_nat_splash_light'
  | 'sfx_nat_pebble_plop'
  | 'sfx_nat_brook_burst'
  | 'sfx_nat_thunder_distant'
  | 'sfx_nat_thunder_roll'
  | 'sfx_nat_wind_gust'
  | 'sfx_nat_leaf_rustle'
  | 'sfx_nat_branch_snap'
  | 'sfx_nat_bird_chirp'
  | 'sfx_nat_owl_hoot'
  | 'sfx_nat_cricket_chirp'
  | 'sfx_nat_fire_crackle'
  | 'sfx_nat_campfire_pop'
  | 'sfx_nat_wave_crash'
  | 'sfx_nat_cave_drip'
  | 'sfx_nat_breeze_burst'
  // Foley & Gestes (18)
  | 'sfx_fol_page_turn'
  | 'sfx_fol_book_close'
  | 'sfx_fol_pen_scratch'
  | 'sfx_fol_chalk_write'
  | 'sfx_fol_keyboard_tap'
  | 'sfx_fol_step_wood'
  | 'sfx_fol_step_gravel'
  | 'sfx_fol_cloth_rustle'
  | 'sfx_fol_silk_swipe'
  | 'sfx_fol_stone_slide'
  | 'sfx_fol_door_creak'
  | 'sfx_fol_door_latch'
  | 'sfx_fol_wood_knock_single'
  | 'sfx_fol_woodblock_double'
  | 'sfx_fol_cork_pop'
  | 'sfx_fol_zipper_zip'
  | 'sfx_fol_coin_flip'
  | 'sfx_fol_leather_creak'
  // Percussion & Daf (16)
  | 'sfx_perc_daf_hit'
  | 'sfx_perc_daf_rim'
  | 'sfx_perc_darbuka_doum'
  | 'sfx_perc_darbuka_tek'
  | 'sfx_perc_bendir_warm'
  | 'sfx_perc_shaker_burst'
  | 'sfx_perc_tambourine_shake'
  | 'sfx_perc_tabla_tap'
  | 'sfx_perc_bamboo_clack'
  | 'sfx_perc_claves_double'
  | 'sfx_perc_maraca_flick'
  | 'sfx_perc_cymbal_swell'
  | 'sfx_perc_hihat_crisp'
  | 'sfx_perc_snare_snap'
  | 'sfx_perc_frame_roll'
  | 'sfx_perc_tom_deep'
  // Tension & Heartbeats (16)
  | 'sfx_tens_heartbeat_single'
  | 'sfx_tens_heartbeat_double'
  | 'sfx_tens_pulse_low'
  | 'sfx_tens_clock_tick'
  | 'sfx_tens_stopwatch_run'
  | 'sfx_tens_suspense_swell'
  | 'sfx_tens_dark_drone_hit'
  | 'sfx_tens_eerie_scrape'
  | 'sfx_tens_static_burst'
  | 'sfx_tens_radio_tune'
  | 'sfx_tens_tape_stop'
  | 'sfx_tens_vinyl_scratch'
  | 'sfx_tens_pause_drop'
  | 'sfx_tens_slow_bow_rise'
  | 'sfx_tens_deep_creak'
  | 'sfx_tens_sub_tremolo'
  // Acoustic / Strings / Wood (14)
  | 'sfx_acou_oud_low'
  | 'sfx_acou_oud_high'
  | 'sfx_acou_harp_arpeggio'
  | 'sfx_acou_harp_single'
  | 'sfx_acou_koto_pluck'
  | 'sfx_acou_guitar_harmonic'
  | 'sfx_acou_pizzicato_pop'
  | 'sfx_acou_piano_low_hit'
  | 'sfx_acou_piano_soft_chord'
  | 'sfx_acou_flute_breath'
  | 'sfx_acou_ney_sigh'
  | 'sfx_acou_kalimba_note'
  | 'sfx_acou_marimba_double'
  | 'sfx_acou_celesta_sparkle'
  // Shimmers & Reveals (12)
  | 'sfx_shim_golden_halo'
  | 'sfx_shim_starlight_twinkle'
  | 'sfx_shim_aurora_sweep'
  | 'sfx_shim_dust_sparkle'
  | 'sfx_shim_angelic_puff'
  | 'sfx_shim_prism_gliss'
  | 'sfx_shim_mist_reveal'
  | 'sfx_shim_sunbeam_bloom'
  | 'sfx_shim_diamond_ping'
  | 'sfx_shim_pearl_cascade'
  | 'sfx_shim_echo_halo'
  | 'sfx_shim_dawn_chord'
  // Breath & Vocal Textures (8)
  | 'sfx_brth_deep_inhale'
  | 'sfx_brth_calm_exhale'
  | 'sfx_brth_vocal_hum_swell'
  | 'sfx_brth_choir_puff'
  | 'sfx_brth_whisper_wind'
  | 'sfx_brth_air_shimmer'
  | 'sfx_brth_sub_vocal_pulse'
  | 'sfx_brth_meditative_ohm';

export const STUDIO_SFX_PRESETS: StudioSfxPreset[] = [
  // ==================== 1. Sonnettes & Alarmes (12) ====================
  { id: 'sfx_vintage_alarm_bell', label: 'Sonnette réveil mécanique', category: 'alarms', description: 'Martèlement rapide de petite cloche réveil qui capte l’attention', durationSec: 1.25, mood: 'attention', intensity: 4 },
  { id: 'sfx_desk_bell_double', label: 'Sonnette comptoir double', category: 'alarms', description: 'Deux coups nets de petite sonnette métallique brillante', durationSec: 0.95, mood: 'attention', intensity: 3 },
  { id: 'sfx_school_bell_ring', label: 'Sonnerie d’appel vive', category: 'alarms', description: 'Sonnerie continue claire façon cloche d’annonce', durationSec: 1.4, mood: 'attention', intensity: 4 },
  { id: 'sfx_urgent_clock_ring', label: 'Réveil urgent 3 rafales', category: 'alarms', description: 'Trois rafales courtes de sonnette pour souligner un point clé', durationSec: 1.35, mood: 'attention', intensity: 5 },
  { id: 'sfx_emergency_klaxon', label: 'Alerte sirène double', category: 'alarms', description: 'Double impulsion montante pour prévenir d’un moment crucial', durationSec: 1.1, mood: 'dramatic', intensity: 5 },
  { id: 'sfx_digital_beep_triple', label: 'Alarme numérique 3 bips', category: 'alarms', description: 'Trois bips électroniques secs et ultra lisibles', durationSec: 0.85, mood: 'attention', intensity: 4 },
  { id: 'sfx_warning_siren_blip', label: 'Signal d’alerte montant', category: 'alarms', description: 'Double sirène courte ascendante haute visibilité', durationSec: 0.9, mood: 'attention', intensity: 4 },
  { id: 'sfx_timer_buzzer', label: 'Buzzer fin de chrono', category: 'alarms', description: 'Avertisseur sonore ferme façon quiz / minuteur', durationSec: 0.8, mood: 'attention', intensity: 4 },
  { id: 'sfx_alarm_brass_alert', label: 'Alerte cuivre noble', category: 'alarms', description: 'Double appel cuivré rond sans agressivité', durationSec: 1.15, mood: 'attention', intensity: 3 },
  { id: 'sfx_alarm_gentle_wake', label: 'Rappel matinal doux', category: 'alarms', description: 'Trois notes douces et claires façon réveil serein', durationSec: 1.3, mood: 'calm', intensity: 2 },
  { id: 'sfx_alarm_classic_blip', label: 'Bip horloge sobre', category: 'alarms', description: 'Double top d’horloge discret et précis', durationSec: 0.65, mood: 'attention', intensity: 2 },
  { id: 'sfx_alarm_soft_double_beep', label: 'Double bip velouté', category: 'alarms', description: 'Avertissement doux en deux pulsations rondes', durationSec: 0.72, mood: 'attention', intensity: 2 },

  // ==================== 2. Cloches, Gongs & Bols (14) ====================
  { id: 'sfx_crystal_bell', label: 'Cloche cristal claire', category: 'bells', description: 'Tintement cristallin pur avec longue résonance brillante', durationSec: 1.3, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_brass_chime', label: 'Carillon laiton noble', category: 'bells', description: 'Résonance métallique chaleureuse idéale avant un verset', durationSec: 1.5, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_elevator_ding_dong', label: 'Ding-Dong annonce', category: 'bells', description: 'Double note classique haute puis basse très reconnaissable', durationSec: 1.05, mood: 'attention', intensity: 3 },
  { id: 'sfx_triple_chime_up', label: 'Carillon 3 notes montantes', category: 'bells', description: 'Arpège ascendant joyeux de trois clochettes', durationSec: 1.15, mood: 'reveal', intensity: 3 },
  { id: 'sfx_temple_gong_mini', label: 'Petit gong d’ouverture', category: 'bells', description: 'Coup profond et solennel pour introduire une révélation', durationSec: 1.75, mood: 'spiritual', intensity: 4 },
  { id: 'sfx_tubular_bell_hit', label: 'Cloche tubulaire solennelle', category: 'bells', description: 'Frappe grave et majestueuse à harmoniques riches', durationSec: 1.65, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_glass_harp_ting', label: 'Tintement verre pur', category: 'bells', description: 'Note aiguë délicate et aérienne qui éveille l’écoute', durationSec: 1.0, mood: 'calm', intensity: 1 },
  { id: 'sfx_wind_chime_sparkle', label: 'Pluie de clochettes', category: 'bells', description: 'Cascade rapide de quatre tintements scintillants', durationSec: 1.25, mood: 'reveal', intensity: 2 },
  { id: 'sfx_bell_tibetan_strike', label: 'Bol tibétain frappé', category: 'bells', description: 'Frappe feutrée suivie d’une onde grave apaisante', durationSec: 2.2, mood: 'spiritual', intensity: 3 },
  { id: 'sfx_bell_singing_bowl_swell', label: 'Bol chantant en halo', category: 'bells', description: 'Montée circulaire d’un bol frotté lentement', durationSec: 2.4, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_bell_bronze_gong_deep', label: 'Grand gong bronze', category: 'bells', description: 'Résonance profonde de bronze pour moment solennel', durationSec: 2.6, mood: 'dramatic', intensity: 5 },
  { id: 'sfx_bell_cathedral_toll', label: 'Bourdon lointain grave', category: 'bells', description: 'Cloche majestueuse réverbérée dans le lointain', durationSec: 2.35, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_bell_zen_soft', label: 'Clochette zen discrète', category: 'bells', description: 'Simple note méditative pure pour encadrer une pause', durationSec: 1.55, mood: 'calm', intensity: 1 },
  { id: 'sfx_bell_handbell_single', label: 'Cloche à main unique', category: 'bells', description: 'Tintement unique clair avec vibration naturelle', durationSec: 1.18, mood: 'attention', intensity: 2 },

  // ==================== 3. Pings, UI & Focus (14) ====================
  { id: 'sfx_sonar_ping', label: 'Ping sonar profond', category: 'pings', description: 'Impulsion radar pure avec écho discret', durationSec: 1.2, mood: 'reveal', intensity: 2 },
  { id: 'sfx_notif_pop_bright', label: 'Notification pop brillante', category: 'pings', description: 'Bruit de notification moderne vif et net', durationSec: 0.45, mood: 'attention', intensity: 2 },
  { id: 'sfx_radar_double_ping', label: 'Double ping précision', category: 'pings', description: 'Deux pings rapides haute précision pour pointer un mot', durationSec: 0.75, mood: 'attention', intensity: 3 },
  { id: 'sfx_hud_lock_on', label: 'Verrouillage focus rapide', category: 'pings', description: 'Séquence de micro-bips techniques avec validation finale', durationSec: 0.7, mood: 'attention', intensity: 3 },
  { id: 'sfx_glass_tap', label: 'Touche verre nette', category: 'pings', description: 'Clic cristallin sec pour marquer une transition', durationSec: 0.35, mood: 'transition', intensity: 1 },
  { id: 'sfx_message_chime', label: 'Alerte message douce', category: 'pings', description: 'Accord de deux notes douces type notification mobile', durationSec: 0.85, mood: 'calm', intensity: 2 },
  { id: 'sfx_camera_focus_beep', label: 'Bip mise au point', category: 'pings', description: 'Double bip aigu façon appareil photo prêt', durationSec: 0.45, mood: 'attention', intensity: 2 },
  { id: 'sfx_coin_spark', label: 'Étincelle réussite', category: 'pings', description: 'Double note rapide très brillante qui attire l’oreille', durationSec: 0.65, mood: 'reveal', intensity: 3 },
  { id: 'sfx_ping_wood_click', label: 'Clic interface en bois', category: 'pings', description: 'Petit clic tactile chaud pour rythme de lecture', durationSec: 0.22, mood: 'organic', intensity: 1 },
  { id: 'sfx_ping_hover_tick', label: 'Micro-tick précision', category: 'pings', description: 'Impulsion ultra courte et propre', durationSec: 0.18, mood: 'transition', intensity: 1 },
  { id: 'sfx_ping_confirm_warm', label: 'Validation chaleureuse', category: 'pings', description: 'Double note ronde montante rassurante', durationSec: 0.68, mood: 'reveal', intensity: 2 },
  { id: 'sfx_ping_toggle_switch', label: 'Bascule interrupteur', category: 'pings', description: 'Bruit mécanique doux de commutation nette', durationSec: 0.26, mood: 'organic', intensity: 2 },
  { id: 'sfx_ping_digital_glitch', label: 'Micro-glitch numérique', category: 'pings', description: 'Coupure granuleuse ultra rapide pour montage vif', durationSec: 0.38, mood: 'transition', intensity: 3 },
  { id: 'sfx_ping_scan_sweep', label: 'Balayage scan court', category: 'pings', description: 'Signal analytique ascendant propre', durationSec: 0.62, mood: 'reveal', intensity: 2 },

  // ==================== 4. Whooshes & Montées (18) ====================
  { id: 'sfx_whoosh_fast', label: 'Whoosh rapide', category: 'transitions', description: 'Souffle traversant rapide pour changement de scène', durationSec: 0.6, mood: 'transition', intensity: 3 },
  { id: 'sfx_whoosh_cinema', label: 'Souffle cinéma large', category: 'transitions', description: 'Whoosh profond stéréo avec assise grave', durationSec: 1.1, mood: 'transition', intensity: 4 },
  { id: 'sfx_riser_tension', label: 'Montée d’attention', category: 'transitions', description: 'Crescendo ascendant qui prépare une phrase importante', durationSec: 1.6, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_swoosh_reverse', label: 'Aspiration inversée', category: 'transitions', description: 'Effet d’aspiration rapide se coupant net sur la parole', durationSec: 0.85, mood: 'transition', intensity: 3 },
  { id: 'sfx_electric_zap', label: 'Éclair transition vif', category: 'transitions', description: 'Décharge synthétique ultra rapide pour coupe franche', durationSec: 0.4, mood: 'transition', intensity: 4 },
  { id: 'sfx_air_swipe_crisp', label: 'Balayage stéréo léger', category: 'transitions', description: 'Passage d’air de gauche à droite très propre', durationSec: 0.55, mood: 'transition', intensity: 2 },
  { id: 'sfx_vinyl_spin_up', label: 'Accélération montante', category: 'transitions', description: 'Glissando harmonique montant en puissance', durationSec: 0.9, mood: 'transition', intensity: 3 },
  { id: 'sfx_curtain_shimmer', label: 'Voile scintillant', category: 'transitions', description: 'Nappe brillante courte pour ouverture de chapitre', durationSec: 1.35, mood: 'reveal', intensity: 3 },
  { id: 'sfx_trans_soft_brush', label: 'Brossage aérien doux', category: 'transitions', description: 'Souffle feutré et lent entre deux idées calmes', durationSec: 0.95, mood: 'calm', intensity: 1 },
  { id: 'sfx_trans_deep_passby', label: 'Passage grave stéréo', category: 'transitions', description: 'Masse d’air grave traversant de gauche à droite', durationSec: 1.45, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_trans_jet_sweep', label: 'Balayage turbine aigu', category: 'transitions', description: 'Souffle filtré dynamique façon turbine lointaine', durationSec: 1.25, mood: 'transition', intensity: 4 },
  { id: 'sfx_trans_wind_tunnel', label: 'Couloir de vent', category: 'transitions', description: 'Transition longue résonante en tunnel d’air', durationSec: 1.7, mood: 'dramatic', intensity: 3 },
  { id: 'sfx_trans_whip_pan', label: 'Fouet caméra gauche-droite', category: 'transitions', description: 'Transition ultra sèche en balayage pan rapide', durationSec: 0.42, mood: 'transition', intensity: 4 },
  { id: 'sfx_trans_sweep_up_silk', label: 'Montée soyeuse', category: 'transitions', description: 'Glissade douce ascendante vers la phrase suivante', durationSec: 1.15, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_trans_dive_down', label: 'Plongée grave', category: 'transitions', description: 'Descente rapide filtrée vers un temps calme', durationSec: 0.92, mood: 'transition', intensity: 3 },
  { id: 'sfx_trans_swirl_vortex', label: 'Tourbillon stéréo', category: 'transitions', description: 'Rotation panoramique enveloppante', durationSec: 1.38, mood: 'reveal', intensity: 3 },
  { id: 'sfx_trans_flutter_cut', label: 'Coupe battement rapide', category: 'transitions', description: 'Effet haché rapide type hélicoptère léger', durationSec: 0.52, mood: 'transition', intensity: 3 },
  { id: 'sfx_trans_ghost_drift', label: 'Glissement vaporeux', category: 'transitions', description: 'Passage spectral lent et mystérieux', durationSec: 1.55, mood: 'calm', intensity: 2 },

  // ==================== 5. Impacts & Cinéma (20) ====================
  { id: 'sfx_sub_drop_punch', label: 'Impact basse profond', category: 'impacts', description: 'Descente sub-basse percutante pour moment fort', durationSec: 0.95, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_wood_knock_double', label: 'Double toc bois', category: 'impacts', description: 'Deux coups de bois secs façon « écoutez bien »', durationSec: 0.6, mood: 'attention', intensity: 3 },
  { id: 'sfx_rim_snap', label: 'Claquement sec', category: 'impacts', description: 'Frappe sèche percussive haute définition', durationSec: 0.3, mood: 'attention', intensity: 3 },
  { id: 'sfx_pop_bubble', label: 'Pop bulle vif', category: 'impacts', description: 'Petit pop ascendant ludique et immédiat', durationSec: 0.25, mood: 'organic', intensity: 2 },
  { id: 'sfx_typewriter_ding', label: 'Clochette machine', category: 'impacts', description: 'Clic mécanique suivi d’une petite clochette nette', durationSec: 0.85, mood: 'attention', intensity: 2 },
  { id: 'sfx_dramatic_boom', label: 'Coup dramatique court', category: 'impacts', description: 'Impact cinéma grave suivi d’un souffle court', durationSec: 1.3, mood: 'dramatic', intensity: 5 },
  { id: 'sfx_finger_snap', label: 'Claquement de doigt', category: 'impacts', description: 'Snap organique net pour capter l’attention instantanément', durationSec: 0.28, mood: 'organic', intensity: 2 },
  { id: 'sfx_attention_stinger', label: 'Accent choc + cloche', category: 'impacts', description: 'Double coup basse + harmonique aiguë ultra accrocheuse', durationSec: 1.15, mood: 'dramatic', intensity: 5 },
  { id: 'sfx_impact_taiko_boom', label: 'Tambour taiko profond', category: 'impacts', description: 'Peau grave tendue avec résonance majestueuse', durationSec: 1.65, mood: 'dramatic', intensity: 5 },
  { id: 'sfx_impact_braam_low', label: 'Braam cinéma grave', category: 'impacts', description: 'Corne synthétique monumentale de bande-annonce', durationSec: 2.1, mood: 'dramatic', intensity: 5 },
  { id: 'sfx_impact_cinema_slam', label: 'Claque métal cinéma', category: 'impacts', description: 'Choc lourd combinant sub-basse et bruit métallique', durationSec: 1.35, mood: 'dramatic', intensity: 5 },
  { id: 'sfx_impact_seismic_thud', label: 'Secousse sismique', category: 'impacts', description: 'Frappe souterraine très grave qui fait vibrer la scène', durationSec: 1.85, mood: 'dramatic', intensity: 5 },
  { id: 'sfx_impact_anvil_ring', label: 'Enclume résonnante', category: 'impacts', description: 'Choc métallique tranchant avec traîne aiguë', durationSec: 1.25, mood: 'attention', intensity: 4 },
  { id: 'sfx_impact_kettle_drum', label: 'Timbale solennelle', category: 'impacts', description: 'Coup de timbale d’orchestre chaud et profond', durationSec: 1.45, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_impact_muted_kick', label: 'Grosse caisse feutrée', category: 'impacts', description: 'Impulsion sourde et propre pour souligner un mot', durationSec: 0.55, mood: 'calm', intensity: 2 },
  { id: 'sfx_impact_thunderclap_hit', label: 'Éclair sec de foudre', category: 'impacts', description: 'Craquement puissant suivi d’un grondement court', durationSec: 1.75, mood: 'dramatic', intensity: 5 },
  { id: 'sfx_impact_hollow_thump', label: 'Coup sourd caverneux', category: 'impacts', description: 'Impact creux en bois massif réverbéré', durationSec: 0.9, mood: 'organic', intensity: 3 },
  { id: 'sfx_impact_whip_crack', label: 'Claquement de fouet', category: 'impacts', description: 'Déflagration sèche très rapide de l’air', durationSec: 0.36, mood: 'transition', intensity: 4 },
  { id: 'sfx_impact_reverse_boom', label: 'Impact inversé aspirant', category: 'impacts', description: 'Montée grave inversée se concluant sur un choc', durationSec: 1.5, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_impact_earth_tremor', label: 'Grondement tellurique', category: 'impacts', description: 'Vibration basse continue avec décroissance lente', durationSec: 2.0, mood: 'dramatic', intensity: 4 },

  // ==================== 6. Nature & Éléments (18) ====================
  { id: 'sfx_nat_water_drop', label: 'Goutte d’eau cristalline', category: 'nature', description: 'Simple goutte tombant dans un bassin calme', durationSec: 0.55, mood: 'calm', intensity: 1 },
  { id: 'sfx_nat_double_drip', label: 'Double goutte claire', category: 'nature', description: 'Deux gouttes rapprochées dans un écho doux', durationSec: 0.85, mood: 'calm', intensity: 1 },
  { id: 'sfx_nat_splash_light', label: 'Éclaboussure légère', category: 'nature', description: 'Petit mouvement d’eau fraîche en surface', durationSec: 0.78, mood: 'organic', intensity: 2 },
  { id: 'sfx_nat_pebble_plop', label: 'Caillou dans l’eau', category: 'nature', description: 'Plop rond suivi de micro-bulles rapides', durationSec: 0.92, mood: 'organic', intensity: 2 },
  { id: 'sfx_nat_brook_burst', label: 'Vaguelette de ruisseau', category: 'nature', description: 'Bref passage d’eau courante limpide', durationSec: 1.25, mood: 'calm', intensity: 2 },
  { id: 'sfx_nat_thunder_distant', label: 'Tonnerre lointain', category: 'nature', description: 'Grondement ample et lent à l’horizon', durationSec: 2.4, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_nat_thunder_roll', label: 'Roulement d’orage', category: 'nature', description: 'Long roulement grave traversant le ciel', durationSec: 2.75, mood: 'dramatic', intensity: 5 },
  { id: 'sfx_nat_wind_gust', label: 'Rafale de vent', category: 'nature', description: 'Bouffée d’air large évoquant un espace ouvert', durationSec: 1.8, mood: 'organic', intensity: 3 },
  { id: 'sfx_nat_leaf_rustle', label: 'Bruissement de feuilles', category: 'nature', description: 'Froissement végétal sec dans la brise', durationSec: 1.1, mood: 'organic', intensity: 1 },
  { id: 'sfx_nat_branch_snap', label: 'Branche qui craque', category: 'nature', description: 'Craquement sec de bois en forêt calme', durationSec: 0.42, mood: 'organic', intensity: 3 },
  { id: 'sfx_nat_bird_chirp', label: 'Chant d’oiseau matinal', category: 'nature', description: 'Trille mélodieux aigu d’oiseau à l’aube', durationSec: 0.95, mood: 'calm', intensity: 2 },
  { id: 'sfx_nat_owl_hoot', label: 'Chouette nocturne', category: 'nature', description: 'Double hululement grave et doux du soir', durationSec: 1.45, mood: 'calm', intensity: 2 },
  { id: 'sfx_nat_cricket_chirp', label: 'Criquet du soir', category: 'nature', description: 'Stridulation fine et régulière de nuit paisible', durationSec: 1.2, mood: 'calm', intensity: 1 },
  { id: 'sfx_nat_fire_crackle', label: 'Crépitement de braise', category: 'nature', description: 'Chaleureuse bouffée d’étincelles de feu de bois', durationSec: 1.4, mood: 'organic', intensity: 2 },
  { id: 'sfx_nat_campfire_pop', label: 'Éclat de bûche', category: 'nature', description: 'Petit claquement sec de bois chaud qui éclate', durationSec: 0.52, mood: 'organic', intensity: 2 },
  { id: 'sfx_nat_wave_crash', label: 'Vague sur le rivage', category: 'nature', description: 'Respiration ample d’écume marine', durationSec: 2.2, mood: 'calm', intensity: 3 },
  { id: 'sfx_nat_cave_drip', label: 'Goutte en grotte', category: 'nature', description: 'Goutte d’eau avec longue réverbération minérale', durationSec: 1.55, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_nat_breeze_burst', label: 'Bouffée d’aube', category: 'nature', description: 'Souffle frais ascendant très doux', durationSec: 1.35, mood: 'calm', intensity: 1 },

  // ==================== 7. Bruits & Gestes / Foley (18) ====================
  { id: 'sfx_fol_page_turn', label: 'Page de livre tournée', category: 'foley', description: 'Froissement net d’une page tournée avec soin', durationSec: 0.62, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_fol_book_close', label: 'Fermeture d’un livre', category: 'foley', description: 'Claquement feutré et respectueux de couverture', durationSec: 0.48, mood: 'calm', intensity: 2 },
  { id: 'sfx_fol_pen_scratch', label: 'Plume sur papier', category: 'foley', description: 'Léger grattement régulier d’écriture manuscrite', durationSec: 0.9, mood: 'organic', intensity: 1 },
  { id: 'sfx_fol_chalk_write', label: 'Craie sur tableau', category: 'foley', description: 'Glissement sec granuleux de craie', durationSec: 0.85, mood: 'organic', intensity: 2 },
  { id: 'sfx_fol_keyboard_tap', label: 'Frappe touche clavier', category: 'foley', description: 'Double clic mécanique sec et moderne', durationSec: 0.34, mood: 'organic', intensity: 2 },
  { id: 'sfx_fol_step_wood', label: 'Pas sur parquet', category: 'foley', description: 'Deux pas lents et creux sur bois ancien', durationSec: 0.78, mood: 'organic', intensity: 2 },
  { id: 'sfx_fol_step_gravel', label: 'Pas sur gravier', category: 'foley', description: 'Crissement granuleux de pas en extérieur', durationSec: 0.88, mood: 'organic', intensity: 2 },
  { id: 'sfx_fol_cloth_rustle', label: 'Froissement de tissu', category: 'foley', description: 'Mouvement doux de vêtement ou rideau', durationSec: 0.68, mood: 'organic', intensity: 1 },
  { id: 'sfx_fol_silk_swipe', label: 'Froufrou de soie', category: 'foley', description: 'Glissement fin et soyeux très léger', durationSec: 0.56, mood: 'transition', intensity: 1 },
  { id: 'sfx_fol_stone_slide', label: 'Pierre qui glisse', category: 'foley', description: 'Frottement grave minéral sur dalle', durationSec: 1.15, mood: 'dramatic', intensity: 3 },
  { id: 'sfx_fol_door_creak', label: 'Grincement de porte', category: 'foley', description: 'Ouverture lente et boisée d’une vieille porte', durationSec: 1.35, mood: 'dramatic', intensity: 3 },
  { id: 'sfx_fol_door_latch', label: 'Loquet de porte', category: 'foley', description: 'Clic métallique franc de fermeture', durationSec: 0.44, mood: 'organic', intensity: 2 },
  { id: 'sfx_fol_wood_knock_single', label: 'Toc bois unique', category: 'foley', description: 'Un seul coup net de bois dense', durationSec: 0.3, mood: 'attention', intensity: 2 },
  { id: 'sfx_fol_woodblock_double', label: 'Double bloc de bois', category: 'foley', description: 'Deux coups clairs façon métronome artisanal', durationSec: 0.54, mood: 'organic', intensity: 2 },
  { id: 'sfx_fol_cork_pop', label: 'Bouchon de liège', category: 'foley', description: 'Décompression sèche et vive d’un bouchon', durationSec: 0.32, mood: 'organic', intensity: 2 },
  { id: 'sfx_fol_zipper_zip', label: 'Fermeture éclair', category: 'foley', description: 'Glissade dentée rapide vers l’aigu', durationSec: 0.58, mood: 'transition', intensity: 2 },
  { id: 'sfx_fol_coin_flip', label: 'Pièce qui tinte', category: 'foley', description: 'Rotation brillante d’une pièce métallique', durationSec: 0.92, mood: 'reveal', intensity: 2 },
  { id: 'sfx_fol_leather_creak', label: 'Craquement de cuir', category: 'foley', description: 'Tension organique douce façon reliure ancienne', durationSec: 0.72, mood: 'organic', intensity: 1 },

  // ==================== 8. Percussions & Daf (16) ====================
  { id: 'sfx_perc_daf_hit', label: 'Daf frappe centrale', category: 'percussion', description: 'Son chaud de tambour sur cadre traditionnel', durationSec: 0.85, mood: 'spiritual', intensity: 3 },
  { id: 'sfx_perc_daf_rim', label: 'Daf bord métallique', category: 'percussion', description: 'Frappe de bord avec tintement d’anneaux', durationSec: 0.72, mood: 'spiritual', intensity: 3 },
  { id: 'sfx_perc_darbuka_doum', label: 'Darbuka Doum', category: 'percussion', description: 'Coup grave profond de main au centre', durationSec: 0.68, mood: 'organic', intensity: 3 },
  { id: 'sfx_perc_darbuka_tek', label: 'Darbuka Tek', category: 'percussion', description: 'Claque aiguë et incisive sur le rebord', durationSec: 0.34, mood: 'attention', intensity: 3 },
  { id: 'sfx_perc_bendir_warm', label: 'Bendir chaleureux', category: 'percussion', description: 'Vibration ronde et résonante de tambour maghrébin', durationSec: 0.95, mood: 'spiritual', intensity: 3 },
  { id: 'sfx_perc_shaker_burst', label: 'Secousse de shaker', category: 'percussion', description: 'Rythme court et aérien de grains secs', durationSec: 0.45, mood: 'transition', intensity: 2 },
  { id: 'sfx_perc_tambourine_shake', label: 'Secousse tambourin', category: 'percussion', description: 'Bruissement vif de petites cymbales', durationSec: 0.76, mood: 'reveal', intensity: 3 },
  { id: 'sfx_perc_tabla_tap', label: 'Frappe tabla souple', category: 'percussion', description: 'Rebond tonal rapide à hauteur glissée', durationSec: 0.62, mood: 'organic', intensity: 2 },
  { id: 'sfx_perc_bamboo_clack', label: 'Claquement bambou', category: 'percussion', description: 'Son sec creux et apaisant façon jardin zen', durationSec: 0.46, mood: 'calm', intensity: 2 },
  { id: 'sfx_perc_claves_double', label: 'Double claves', category: 'percussion', description: 'Deux baguettes de bois dur très claires', durationSec: 0.48, mood: 'attention', intensity: 2 },
  { id: 'sfx_perc_maraca_flick', label: 'Coup de maraca', category: 'percussion', description: 'Accent sec sablé en rafale courte', durationSec: 0.35, mood: 'transition', intensity: 1 },
  { id: 'sfx_perc_cymbal_swell', label: 'Montée de cymbale', category: 'percussion', description: 'Crescendo métallique soyeux de cymbale suspendue', durationSec: 1.95, mood: 'reveal', intensity: 4 },
  { id: 'sfx_perc_hihat_crisp', label: 'Charleston sec', category: 'percussion', description: 'Fermeture aiguë nette pour marquer un temps', durationSec: 0.28, mood: 'transition', intensity: 2 },
  { id: 'sfx_perc_snare_snap', label: 'Caisse claire sèche', category: 'percussion', description: 'Frappe percussive nerveuse pour coupe franche', durationSec: 0.36, mood: 'attention', intensity: 4 },
  { id: 'sfx_perc_frame_roll', label: 'Roulement de cadre', category: 'percussion', description: 'Courte rafale roulée sur peau tendue', durationSec: 1.1, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_perc_tom_deep', label: 'Tom grave ample', category: 'percussion', description: 'Coup chaud descendant sur fût profond', durationSec: 0.88, mood: 'dramatic', intensity: 3 },

  // ==================== 9. Tension & Battements (16) ====================
  { id: 'sfx_tens_heartbeat_single', label: 'Battement de cœur simple', category: 'tension', description: 'Pulsation sourde unique organique', durationSec: 0.65, mood: 'dramatic', intensity: 3 },
  { id: 'sfx_tens_heartbeat_double', label: 'Battement de cœur double', category: 'tension', description: 'Double pulsation « boum-boum » intense', durationSec: 1.05, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_tens_pulse_low', label: 'Pulsation basse lente', category: 'tension', description: 'Onde sourde répétée pour soutenir le suspense', durationSec: 1.8, mood: 'dramatic', intensity: 3 },
  { id: 'sfx_tens_clock_tick', label: 'Tic-tac d’horloge', category: 'tension', description: 'Double battement mécanique de pendule', durationSec: 0.95, mood: 'attention', intensity: 2 },
  { id: 'sfx_tens_stopwatch_run', label: 'Chrono rapide 4 ticks', category: 'tension', description: 'Quatre tops pressants de compte à rebours', durationSec: 1.1, mood: 'attention', intensity: 3 },
  { id: 'sfx_tens_suspense_swell', label: 'Gonflement suspense', category: 'tension', description: 'Nappe dissonante montante vers une révélation', durationSec: 2.1, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_tens_dark_drone_hit', label: 'Coup grave sombre', category: 'tension', description: 'Accord très bas tendu à longue traîne', durationSec: 2.3, mood: 'dramatic', intensity: 5 },
  { id: 'sfx_tens_eerie_scrape', label: 'Frottement métallique', category: 'tension', description: 'Archet grinçant sur lame pour climat grave', durationSec: 1.5, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_tens_static_burst', label: 'Parasite radio bref', category: 'tension', description: 'Décharge de neige analogique courte', durationSec: 0.45, mood: 'transition', intensity: 3 },
  { id: 'sfx_tens_radio_tune', label: 'Réglage radio analogique', category: 'tension', description: 'Balayage de fréquences avec sifflement subtil', durationSec: 1.15, mood: 'transition', intensity: 3 },
  { id: 'sfx_tens_tape_stop', label: 'Arrêt de bande vinyle', category: 'tension', description: 'Décélération nette d’un son qui s’éteint', durationSec: 0.95, mood: 'transition', intensity: 4 },
  { id: 'sfx_tens_vinyl_scratch', label: 'Scratch vinyle court', category: 'tension', description: 'Aller-retour rapide sur sillon de disque', durationSec: 0.52, mood: 'transition', intensity: 3 },
  { id: 'sfx_tens_pause_drop', label: 'Chute vers le silence', category: 'tension', description: 'Descente rapide ouvrant une pause dramatique', durationSec: 0.85, mood: 'dramatic', intensity: 3 },
  { id: 'sfx_tens_slow_bow_rise', label: 'Montée d’archet lente', category: 'tension', description: 'Cordes frottées tendues montant en intensité', durationSec: 2.25, mood: 'dramatic', intensity: 4 },
  { id: 'sfx_tens_deep_creak', label: 'Tension bois profond', category: 'tension', description: 'Grincement grave lent créant de la gravité', durationSec: 1.4, mood: 'dramatic', intensity: 3 },
  { id: 'sfx_tens_sub_tremolo', label: 'Trémolo sub-basse', category: 'tension', description: 'Vibration grave modulée en vagues serrées', durationSec: 1.65, mood: 'dramatic', intensity: 3 },

  // ==================== 10. Cordes, Bois & Instruments Doux (14) ====================
  { id: 'sfx_acou_oud_low', label: 'Corde de oud grave', category: 'acoustic', description: 'Pincement rond et boisé dans le registre grave', durationSec: 1.4, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_acou_oud_high', label: 'Corde de oud aiguë', category: 'acoustic', description: 'Note pincée expressive orientale claire', durationSec: 1.2, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_acou_harp_arpeggio', label: 'Arpège de harpe', category: 'acoustic', description: 'Cascade ascendante lumineuse de cinq cordes', durationSec: 1.6, mood: 'reveal', intensity: 2 },
  { id: 'sfx_acou_harp_single', label: 'Note de harpe pure', category: 'acoustic', description: 'Simple corde délicate et cristalline', durationSec: 1.25, mood: 'calm', intensity: 1 },
  { id: 'sfx_acou_koto_pluck', label: 'Pincement koto', category: 'acoustic', description: 'Attaque sèche boisée à belle résonance asiatique', durationSec: 1.1, mood: 'organic', intensity: 2 },
  { id: 'sfx_acou_guitar_harmonic', label: 'Harmonique guitare', category: 'acoustic', description: 'Son pur effleuré flottant dans l’air', durationSec: 1.35, mood: 'calm', intensity: 1 },
  { id: 'sfx_acou_pizzicato_pop', label: 'Pizzicato léger', category: 'acoustic', description: 'Corde pincée vive et courte pour ponctuer', durationSec: 0.48, mood: 'attention', intensity: 2 },
  { id: 'sfx_acou_piano_low_hit', label: 'Note de piano grave', category: 'acoustic', description: 'Frappe feutrée et profonde de piano acoustique', durationSec: 1.85, mood: 'dramatic', intensity: 3 },
  { id: 'sfx_acou_piano_soft_chord', label: 'Accord piano doux', category: 'acoustic', description: 'Accord ouvert apaisant en fondu naturel', durationSec: 2.15, mood: 'calm', intensity: 2 },
  { id: 'sfx_acou_flute_breath', label: 'Souffle de flûte', category: 'acoustic', description: 'Note boisée courte portée par un souffle doux', durationSec: 1.35, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_acou_ney_sigh', label: 'Soupir de ney', category: 'acoustic', description: 'Mélodie d’une note de roseau contemplative', durationSec: 1.9, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_acou_kalimba_note', label: 'Note kalimba chaude', category: 'acoustic', description: 'Lame métallique ronde et boisée', durationSec: 0.95, mood: 'calm', intensity: 1 },
  { id: 'sfx_acou_marimba_double', label: 'Double marimba', category: 'acoustic', description: 'Deux notes de bois chaudes montantes', durationSec: 0.82, mood: 'reveal', intensity: 2 },
  { id: 'sfx_acou_celesta_sparkle', label: 'Éclat célesta', category: 'acoustic', description: 'Trois petites notes aériennes scintillantes', durationSec: 1.28, mood: 'reveal', intensity: 2 },

  // ==================== 11. Lumières & Éclats (12) ====================
  { id: 'sfx_shim_golden_halo', label: 'Halo doré enveloppant', category: 'shimmers', description: 'Nappe harmonique lumineuse ouvrant un verset', durationSec: 2.1, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_shim_starlight_twinkle', label: 'Scintillement d’étoile', category: 'shimmers', description: 'Éclats aigus fins évoquant un ciel nocturne', durationSec: 1.35, mood: 'reveal', intensity: 1 },
  { id: 'sfx_shim_aurora_sweep', label: 'Aurore lumineuse', category: 'shimmers', description: 'Voile spectral lent montant doucement', durationSec: 2.2, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_shim_dust_sparkle', label: 'Poussière d’or', category: 'shimmers', description: 'Micro-tintements épars façon poussière éclairée', durationSec: 1.45, mood: 'reveal', intensity: 1 },
  { id: 'sfx_shim_angelic_puff', label: 'Souffle céleste', category: 'shimmers', description: 'Accord pur ouvert en vague douce', durationSec: 2.0, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_shim_prism_gliss', label: 'Prisme en glissade', category: 'shimmers', description: 'Arc irisé de notes aiguës rapides', durationSec: 1.18, mood: 'reveal', intensity: 2 },
  { id: 'sfx_shim_mist_reveal', label: 'Révélation de brume', category: 'shimmers', description: 'Ouverture douce filtrée du grave vers l’aigu', durationSec: 1.75, mood: 'reveal', intensity: 2 },
  { id: 'sfx_shim_sunbeam_bloom', label: 'Rayon d’aube', category: 'shimmers', description: 'Épanouissement lumineux progressif', durationSec: 1.9, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_shim_diamond_ping', label: 'Éclat diamant', category: 'shimmers', description: 'Harmonique pure très fine à longue queue', durationSec: 1.4, mood: 'reveal', intensity: 2 },
  { id: 'sfx_shim_pearl_cascade', label: 'Cascade de perles', category: 'shimmers', description: 'Succession rapide de petites notes liquides', durationSec: 1.3, mood: 'reveal', intensity: 2 },
  { id: 'sfx_shim_echo_halo', label: 'Halo en écho', category: 'shimmers', description: 'Impulsion douce répétée en échos lointains', durationSec: 1.85, mood: 'calm', intensity: 2 },
  { id: 'sfx_shim_dawn_chord', label: 'Accord d’aurore', category: 'shimmers', description: 'Quinte ouverte lumineuse pour conclure en paix', durationSec: 2.4, mood: 'spiritual', intensity: 2 },

  // ==================== 12. Souffles & Textures Vocales (8) ====================
  { id: 'sfx_brth_deep_inhale', label: 'Inspiration profonde', category: 'breath', description: 'Souffle lent ascendant préparant une phrase', durationSec: 1.35, mood: 'calm', intensity: 1 },
  { id: 'sfx_brth_calm_exhale', label: 'Expiration apaisante', category: 'breath', description: 'Long souffle doux pour poser un silence', durationSec: 1.6, mood: 'calm', intensity: 1 },
  { id: 'sfx_brth_vocal_hum_swell', label: 'Murmure vocal chaud', category: 'breath', description: 'Bourdon vocal rond formant O/A en vague douce', durationSec: 2.15, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_brth_choir_puff', label: 'Souffle de chœur', category: 'breath', description: 'Voile choral chaleureux de courte durée', durationSec: 2.0, mood: 'spiritual', intensity: 2 },
  { id: 'sfx_brth_whisper_wind', label: 'Chuchotement d’air', category: 'breath', description: 'Texture filtrée très fine évoquant un secret', durationSec: 1.25, mood: 'calm', intensity: 1 },
  { id: 'sfx_brth_air_shimmer', label: 'Halo d’air pur', category: 'breath', description: 'Bruit rose sculpté en vague aérienne', durationSec: 1.5, mood: 'calm', intensity: 1 },
  { id: 'sfx_brth_sub_vocal_pulse', label: 'Pulsation grave douce', category: 'breath', description: 'Résonance pectorale profonde et feutrée', durationSec: 1.4, mood: 'dramatic', intensity: 2 },
  { id: 'sfx_brth_meditative_ohm', label: 'Résonance méditative', category: 'breath', description: 'Longue voyelle formantique grave apaisante', durationSec: 2.5, mood: 'spiritual', intensity: 2 },
];

const SFX_PRESET_MAP = new Map<string, StudioSfxPreset>(
  STUDIO_SFX_PRESETS.map((p) => [p.id, p])
);

export function getSfxPresetById(id: string): StudioSfxPreset | undefined {
  return SFX_PRESET_MAP.get(id);
}

export function getSfxPresetLabel(id: string): string {
  return getSfxPresetById(id)?.label || 'Effet sonore';
}

function seededNoiseRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function twoPi(freq: number, t: number): number {
  return Math.sin(2 * Math.PI * freq * t);
}

function bellPartialMix(
  t: number,
  baseFreq: number,
  ratios: number[],
  amps: number[],
  decays: number[]
): number {
  let sum = 0;
  for (let i = 0; i < ratios.length; i++) {
    sum +=
      amps[i] * Math.exp(-decays[i] * t) * Math.sin(2 * Math.PI * baseFreq * ratios[i] * t);
  }
  return sum;
}

function hashString(str: string): number {
  let seed = 2166136261;
  for (let i = 0; i < str.length; i++) {
    seed = Math.imul(seed ^ str.charCodeAt(i), 16777619);
  }
  return seed >>> 0;
}

// Fast parametric helper recipe for each of the 140 additional SFX
function synthesizeExtendedSfxFrame(
  sfxId: StudioSfxId,
  t: number,
  progress: number,
  durationSec: number,
  safeRate: number,
  wL: number,
  wR: number,
  st: {
    lpL: number;
    lpR: number;
    hpL: number;
    hpR: number;
    bpL: number;
    bpR: number;
    prevRawL: number;
    prevRawR: number;
    phaseA: number;
    phaseB: number;
    rng: () => number;
    hash: number;
  }
): [number, number] {
  let L = 0;
  let R = 0;
  const h = st.hash;
  // Smooth lowpass/highpass helpers
  const lpStep = (alpha: number) => {
    st.lpL = st.lpL * (1 - alpha) + wL * alpha;
    st.lpR = st.lpR * (1 - alpha) + wR * alpha;
  };
  const hpStep = (alpha: number) => {
    st.hpL = alpha * (st.hpL + wL - st.prevRawL);
    st.hpR = alpha * (st.hpR + wR - st.prevRawR);
    st.prevRawL = wL;
    st.prevRawR = wR;
  };
  const bpStep = (lowAlpha: number, highAlpha: number) => {
    st.lpL = st.lpL * (1 - lowAlpha) + wL * lowAlpha;
    st.lpR = st.lpR * (1 - lowAlpha) + wR * lowAlpha;
    st.bpL = st.bpL * (1 - highAlpha) + (wL - st.lpL) * highAlpha;
    st.bpR = st.bpR * (1 - highAlpha) + (wR - st.lpR) * highAlpha;
  };

  switch (sfxId) {
    // ---- Alarms (4) ----
    case 'sfx_alarm_brass_alert': {
      const hit = t < 0.45 ? t : t >= 0.52 ? t - 0.52 : -1;
      if (hit >= 0 && hit < 0.45) {
        const env = Math.min(1, hit / 0.025) * Math.exp(-hit * 3.8);
        const f = hit === t ? 523.25 : 659.25;
        const s = (0.6 * twoPi(f, hit) + 0.25 * twoPi(f * 2, hit) + 0.15 * twoPi(f * 3, hit)) * env * 0.72;
        L = s;
        R = s * 0.94;
      }
      break;
    }
    case 'sfx_alarm_gentle_wake': {
      const notes = [
        { at: 0, f: 523.25 },
        { at: 0.28, f: 659.25 },
        { at: 0.56, f: 783.99 },
      ];
      for (const n of notes) {
        const dt = t - n.at;
        if (dt >= 0) {
          const v = bellPartialMix(dt, n.f, [1, 2, 3], [0.55, 0.18, 0.07], [3.2, 5.2, 8]);
          L += v * 0.6;
          R += v * 0.58;
        }
      }
      break;
    }
    case 'sfx_alarm_classic_blip': {
      const local = t < 0.12 ? t : t >= 0.26 && t < 0.42 ? t - 0.26 : -1;
      if (local >= 0) {
        const env = Math.min(1, local / 0.005) * Math.exp(-local * 18);
        L = (0.8 * twoPi(1760, local) + 0.15 * twoPi(3520, local)) * env * 0.7;
        R = L;
      }
      break;
    }
    case 'sfx_alarm_soft_double_beep': {
      const local = t < 0.2 ? t : t >= 0.28 && t < 0.52 ? t - 0.28 : -1;
      if (local >= 0) {
        const env = Math.sin(Math.PI * Math.min(1, local / 0.2)) * Math.exp(-local * 3.5);
        L = (0.85 * twoPi(740, local) + 0.15 * twoPi(1480, local)) * env * 0.72;
        R = L * 0.96;
      }
      break;
    }

    // ---- Bells & Bowls (6) ----
    case 'sfx_bell_tibetan_strike': {
      const swell = Math.min(1, t / 0.04);
      L = bellPartialMix(t, 196, [1, 2.71, 4.92, 7.21], [0.68, 0.34, 0.16, 0.08], [0.95, 1.4, 2.2, 3.6]) * swell * 0.8;
      R = bellPartialMix(t, 197.4, [1, 2.71, 4.92, 7.21], [0.68, 0.34, 0.16, 0.08], [0.95, 1.4, 2.2, 3.6]) * swell * 0.8;
      break;
    }
    case 'sfx_bell_singing_bowl_swell': {
      const env = Math.pow(Math.sin(Math.PI * progress), 1.4);
      const beatL = 0.82 + 0.18 * twoPi(2.2, t);
      const beatR = 0.82 + 0.18 * twoPi(2.4, t + 0.3);
      L = (0.65 * twoPi(293.66, t) + 0.25 * twoPi(812.5, t) + 0.1 * twoPi(1490, t)) * env * beatL * 0.72;
      R = (0.65 * twoPi(295.2, t) + 0.25 * twoPi(815.0, t) + 0.1 * twoPi(1493, t)) * env * beatR * 0.72;
      break;
    }
    case 'sfx_bell_bronze_gong_deep': {
      const swell = Math.min(1, t / 0.08);
      lpStep(0.12);
      const body = bellPartialMix(t, 110, [1, 1.56, 2.18, 3.09, 4.14], [0.6, 0.35, 0.24, 0.18, 0.1], [0.85, 1.15, 1.55, 2.1, 3.0]);
      const wash = st.lpL * Math.exp(-t * 1.4) * 0.35;
      L = (body + wash) * swell * 0.82;
      R = (bellPartialMix(t, 111.1, [1, 1.56, 2.18, 3.09, 4.14], [0.6, 0.35, 0.24, 0.18, 0.1], [0.85, 1.15, 1.55, 2.1, 3.0]) + st.lpR * Math.exp(-t * 1.4) * 0.35) * swell * 0.82;
      break;
    }
    case 'sfx_bell_cathedral_toll': {
      const swell = Math.min(1, t / 0.025);
      L = bellPartialMix(t, 164.81, [0.5, 1, 1.2, 1.5, 2.0, 2.98], [0.4, 0.6, 0.35, 0.28, 0.2, 0.12], [0.9, 1.2, 1.5, 1.9, 2.6, 3.8]) * swell * 0.8;
      R = bellPartialMix(t, 165.6, [0.5, 1, 1.2, 1.5, 2.0, 2.98], [0.4, 0.6, 0.35, 0.28, 0.2, 0.12], [0.9, 1.2, 1.5, 1.9, 2.6, 3.8]) * swell * 0.8;
      break;
    }
    case 'sfx_bell_zen_soft': {
      L = bellPartialMix(t, 698.46, [1, 2.01, 3.51], [0.65, 0.2, 0.08], [2.2, 3.8, 6.2]) * 0.72;
      R = bellPartialMix(t, 699.4, [1, 2.01, 3.51], [0.65, 0.2, 0.08], [2.2, 3.8, 6.2]) * 0.72;
      break;
    }
    case 'sfx_bell_handbell_single': {
      const vib = 0.88 + 0.12 * twoPi(6.5, t);
      L = bellPartialMix(t, 1244.5, [1, 2.02, 2.94, 4.11], [0.6, 0.3, 0.18, 0.1], [3.0, 4.4, 6.0, 8.2]) * vib * 0.74;
      R = L * 0.95;
      break;
    }

    // ---- Pings (6) ----
    case 'sfx_ping_wood_click': {
      const env = Math.exp(-t * 36);
      L = (0.75 * twoPi(960, t) + 0.25 * twoPi(1520, t) + 0.2 * wL * Math.exp(-t * 95)) * env * 0.85;
      R = L;
      break;
    }
    case 'sfx_ping_hover_tick': {
      const env = Math.exp(-t * 58);
      L = (0.7 * twoPi(2150, t) + 0.3 * twoPi(3400, t)) * env * 0.72;
      R = L;
      break;
    }
    case 'sfx_ping_confirm_warm': {
      const n1 = bellPartialMix(t, 587.33, [1, 2], [0.6, 0.16], [5.8, 9]);
      const dt = t - 0.14;
      const n2 = dt >= 0 ? bellPartialMix(dt, 880, [1, 2], [0.65, 0.18], [4.2, 7]) : 0;
      L = (n1 + n2) * 0.72;
      R = L;
      break;
    }
    case 'sfx_ping_toggle_switch': {
      const k1 = Math.exp(-t * 60) * twoPi(1180, t) * 0.65;
      const dt = t - 0.08;
      const k2 = dt >= 0 ? Math.exp(-dt * 48) * twoPi(1560, dt) * 0.75 : 0;
      L = (k1 + k2 + wL * Math.exp(-t * 110) * 0.22) * 0.8;
      R = L;
      break;
    }
    case 'sfx_ping_digital_glitch': {
      const step = Math.floor(t * 55);
      const freq = 320 + ((step * 521 + h) % 1900);
      const gate = ((step + h) % 3 === 0) ? 0.25 : 1;
      const env = Math.sin(Math.PI * progress);
      L = (Math.sign(twoPi(freq, t)) * 0.45 + wL * 0.45) * gate * env * 0.58;
      R = (Math.sign(twoPi(freq * 1.07, t)) * 0.45 + wR * 0.45) * gate * env * 0.58;
      break;
    }
    case 'sfx_ping_scan_sweep': {
      const f = 600 + 1800 * Math.pow(progress, 1.3);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const env = Math.sin(Math.PI * progress);
      const pulse = 0.7 + 0.3 * twoPi(24, t);
      L = Math.sin(st.phaseA) * env * pulse * 0.66;
      R = L;
      break;
    }

    // ---- Impacts (12) ----
    case 'sfx_impact_taiko_boom': {
      const f = 52 + 110 * Math.exp(-t * 16);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      lpStep(0.14);
      const skin = Math.sin(st.phaseA) * Math.exp(-t * 2.2) * 0.85;
      const slap = st.lpL * Math.exp(-t * 18) * 0.55;
      L = (skin + slap) * 0.9;
      R = (skin + st.lpR * Math.exp(-t * 18) * 0.55) * 0.9;
      break;
    }
    case 'sfx_impact_braam_low': {
      const env = Math.min(1, t / 0.06) * Math.exp(-t * 1.25);
      const f = 55 - 8 * progress;
      const saw = (phase: number) => 2 * ((phase / (2 * Math.PI)) % 1) - 1;
      st.phaseA += (2 * Math.PI * f) / safeRate;
      st.phaseB += (2 * Math.PI * (f * 1.006)) / safeRate;
      const raw = (saw(st.phaseA) * 0.45 + Math.sin(st.phaseA) * 0.55 + Math.sin(st.phaseA * 1.5) * 0.25);
      const rawR = (saw(st.phaseB) * 0.45 + Math.sin(st.phaseB) * 0.55 + Math.sin(st.phaseB * 1.5) * 0.25);
      const filt = 0.14 + 0.25 * Math.exp(-t * 1.8);
      st.lpL = st.lpL * (1 - filt) + raw * filt;
      st.lpR = st.lpR * (1 - filt) + rawR * filt;
      L = st.lpL * env * 1.25;
      R = st.lpR * env * 1.25;
      break;
    }
    case 'sfx_impact_cinema_slam': {
      const f = 40 + 135 * Math.exp(-t * 18);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      lpStep(0.32);
      const metal = bellPartialMix(t, 410, [1, 1.73, 2.57, 3.81], [0.28, 0.2, 0.14, 0.08], [6, 8, 11, 15]);
      L = (Math.sin(st.phaseA) * Math.exp(-t * 2.8) * 0.72 + st.lpL * Math.exp(-t * 5) * 0.55 + metal) * 0.88;
      R = (Math.sin(st.phaseA) * Math.exp(-t * 2.8) * 0.72 + st.lpR * Math.exp(-t * 5) * 0.55 + metal * 0.96) * 0.88;
      break;
    }
    case 'sfx_impact_seismic_thud': {
      const f = 32 + 95 * Math.exp(-t * 11);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      lpStep(0.06);
      const sub = Math.sin(st.phaseA) * Math.exp(-t * 1.8) * 0.9;
      const rumble = st.lpL * Math.exp(-t * 1.5) * 0.9;
      L = (sub + rumble) * 0.85;
      R = (sub + st.lpR * Math.exp(-t * 1.5) * 0.9) * 0.85;
      break;
    }
    case 'sfx_impact_anvil_ring': {
      const strike = wL * Math.exp(-t * 90) * 0.6;
      const ring = bellPartialMix(t, 1180, [1, 1.48, 2.13, 3.07, 4.21], [0.55, 0.35, 0.25, 0.18, 0.12], [2.8, 3.6, 5.2, 7.0, 9.5]);
      L = (strike + ring) * 0.78;
      R = (strike * 0.9 + ring) * 0.78;
      break;
    }
    case 'sfx_impact_kettle_drum': {
      const f = 82 + 48 * Math.exp(-t * 18);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const body = (Math.sin(st.phaseA) * 0.72 + Math.sin(st.phaseA * 1.5) * 0.22 + Math.sin(st.phaseA * 2.1) * 0.1) * Math.exp(-t * 2.6);
      lpStep(0.2);
      L = (body + st.lpL * Math.exp(-t * 25) * 0.45) * 0.88;
      R = L;
      break;
    }
    case 'sfx_impact_muted_kick': {
      const f = 54 + 125 * Math.exp(-t * 30);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      L = Math.sin(st.phaseA) * Math.exp(-t * 7.5) * 0.9;
      R = L;
      break;
    }
    case 'sfx_impact_thunderclap_hit': {
      const crack = hpStep(0.72);
      void crack;
      lpStep(0.08 + 0.35 * Math.exp(-t * 9));
      const crackEnv = Math.exp(-t * 12);
      const rollEnv = Math.min(1, t / 0.05) * Math.exp(-t * 1.65) * (0.75 + 0.25 * twoPi(7.5, t));
      L = (st.hpL * crackEnv * 0.65 + st.lpL * rollEnv * 1.15) * 0.85;
      R = (st.hpR * crackEnv * 0.65 + st.lpR * rollEnv * 1.15) * 0.85;
      break;
    }
    case 'sfx_impact_hollow_thump': {
      const f = 135 + 100 * Math.exp(-t * 24);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      L = (Math.sin(st.phaseA) * 0.72 + twoPi(280, t) * 0.22 * Math.exp(-t * 14)) * Math.exp(-t * 5.2) * 0.88;
      R = L;
      break;
    }
    case 'sfx_impact_whip_crack': {
      hpStep(0.8);
      const pre = t < 0.14 ? (t / 0.14) * 0.25 : 0;
      const snap = t >= 0.14 ? Math.exp(-(t - 0.14) * 32) : 0;
      L = st.hpL * (pre + snap) * 0.9;
      R = st.hpR * (pre + snap) * 0.88;
      break;
    }
    case 'sfx_impact_reverse_boom': {
      const split = durationSec * 0.78;
      if (t < split) {
        const rev = Math.pow(t / split, 2.8);
        lpStep(0.18);
        L = (st.lpL * 0.75 + twoPi(65 + 75 * (t / split), t) * 0.4) * rev * 0.85;
        R = (st.lpR * 0.75 + twoPi(65 + 75 * (t / split), t) * 0.4) * rev * 0.85;
      } else {
        const dt = t - split;
        const f = 46 + 110 * Math.exp(-dt * 24);
        st.phaseA += (2 * Math.PI * f) / safeRate;
        L = Math.sin(st.phaseA) * Math.exp(-dt * 6) * 0.92;
        R = L;
      }
      break;
    }
    case 'sfx_impact_earth_tremor': {
      lpStep(0.05);
      const env = Math.min(1, t / 0.08) * Math.exp(-t * 1.4);
      const mod = 0.72 + 0.28 * twoPi(9.5, t);
      L = (st.lpL * 1.3 + twoPi(38, t) * 0.45 * mod) * env * 0.85;
      R = (st.lpR * 1.3 + twoPi(40, t) * 0.45 * mod) * env * 0.85;
      break;
    }

    // ---- Transitions (10) ----
    case 'sfx_trans_soft_brush': {
      const arch = Math.pow(Math.sin(Math.PI * progress), 1.4);
      bpStep(0.12, 0.25);
      L = st.bpL * arch * (1 - 0.35 * progress) * 0.85;
      R = st.bpR * arch * (0.65 + 0.35 * progress) * 0.85;
      break;
    }
    case 'sfx_trans_deep_passby': {
      const arch = Math.pow(Math.sin(Math.PI * progress), 1.6);
      lpStep(0.06 + 0.14 * arch);
      const panL = Math.cos(progress * Math.PI * 0.5);
      const panR = Math.sin(progress * Math.PI * 0.5);
      const f = 92 - 42 * progress;
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const body = st.lpL * 1.15 + Math.sin(st.phaseA) * 0.35;
      L = body * arch * (0.4 + 0.7 * panL) * 0.85;
      R = (st.lpR * 1.15 + Math.sin(st.phaseA) * 0.35) * arch * (0.4 + 0.7 * panR) * 0.85;
      break;
    }
    case 'sfx_trans_jet_sweep': {
      const arch = Math.sin(Math.PI * progress);
      bpStep(0.08 + 0.55 * progress, 0.35);
      const f = 180 + 1600 * Math.sin(Math.PI * progress);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      L = (st.bpL * 0.9 + Math.sin(st.phaseA) * 0.18) * arch * 0.85;
      R = (st.bpR * 0.9 + Math.sin(st.phaseA) * 0.18) * arch * 0.85;
      break;
    }
    case 'sfx_trans_wind_tunnel': {
      const arch = Math.sin(Math.PI * progress);
      bpStep(0.04 + 0.18 * arch, 0.14);
      L = (st.bpL * 1.3 + twoPi(140 + 60 * arch, t) * 0.12) * arch * 0.88;
      R = (st.bpR * 1.3 + twoPi(144 + 60 * arch, t) * 0.12) * arch * 0.88;
      break;
    }
    case 'sfx_trans_whip_pan': {
      const arch = Math.pow(Math.sin(Math.PI * progress), 2.0);
      lpStep(0.28 + 0.38 * arch);
      const panL = 1 - progress;
      const panR = progress;
      L = st.lpL * arch * (0.2 + 0.95 * panL) * 0.95;
      R = st.lpR * arch * (0.2 + 0.95 * panR) * 0.95;
      break;
    }
    case 'sfx_trans_sweep_up_silk': {
      const env = Math.pow(Math.sin(Math.PI * progress), 1.25);
      const f = 260 * Math.pow(4.5, progress);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      bpStep(0.15 + 0.3 * progress, 0.25);
      L = (Math.sin(st.phaseA) * 0.35 + st.bpL * 0.65) * env * 0.78;
      R = (Math.sin(st.phaseA * 1.003) * 0.35 + st.bpR * 0.65) * env * 0.78;
      break;
    }
    case 'sfx_trans_dive_down': {
      const env = Math.sin(Math.PI * progress) * (1 - 0.35 * progress);
      const f = 1400 * Math.pow(0.06, progress);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      lpStep(0.32 * (1 - progress * 0.85) + 0.04);
      L = (Math.sin(st.phaseA) * 0.45 + st.lpL * 0.6) * env * 0.82;
      R = (Math.sin(st.phaseA) * 0.45 + st.lpR * 0.6) * env * 0.82;
      break;
    }
    case 'sfx_trans_swirl_vortex': {
      const arch = Math.sin(Math.PI * progress);
      const pan = Math.sin(2 * Math.PI * 3.5 * progress);
      bpStep(0.12 + 0.25 * (0.5 + 0.5 * pan), 0.25);
      const f = 280 + 340 * Math.sin(Math.PI * progress);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      L = (st.bpL * 0.85 + Math.sin(st.phaseA) * 0.2) * arch * (0.55 + 0.45 * pan) * 0.85;
      R = (st.bpR * 0.85 + Math.sin(st.phaseA) * 0.2) * arch * (0.55 - 0.45 * pan) * 0.85;
      break;
    }
    case 'sfx_trans_flutter_cut': {
      const arch = Math.sin(Math.PI * progress);
      const chop = 0.5 + 0.5 * Math.sign(twoPi(28, t));
      lpStep(0.28);
      L = st.lpL * arch * (0.25 + 0.75 * chop) * 0.88;
      R = st.lpR * arch * (0.25 + 0.75 * (1 - chop)) * 0.88;
      break;
    }
    case 'sfx_trans_ghost_drift': {
      const arch = Math.pow(Math.sin(Math.PI * progress), 1.3);
      bpStep(0.08, 0.22);
      const tone = twoPi(392 + 120 * progress, t) * 0.22 + twoPi(587.33 + 80 * progress, t) * 0.16;
      L = (st.bpL * 0.65 + tone) * arch * 0.78;
      R = (st.bpR * 0.65 + twoPi(395 + 120 * progress, t) * 0.22) * arch * 0.78;
      break;
    }

    // ---- Nature & Elements (18) ----
    case 'sfx_nat_water_drop': {
      const f = 680 + 950 * (1 - Math.exp(-t * 22));
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const env = Math.min(1, t / 0.004) * Math.exp(-t * 14);
      L = Math.sin(st.phaseA) * env * 0.82;
      R = L;
      break;
    }
    case 'sfx_nat_double_drip': {
      const d1 = t < 0.3 ? Math.sin(2 * Math.PI * (720 + 620 * Math.min(1, t * 14)) * t) * Math.exp(-t * 16) : 0;
      const dt = t - 0.28;
      const d2 = dt >= 0 ? Math.sin(2 * Math.PI * (900 + 780 * Math.min(1, dt * 14)) * dt) * Math.exp(-dt * 13) : 0;
      L = (d1 + d2) * 0.8;
      R = (d1 * 0.9 + d2) * 0.8;
      break;
    }
    case 'sfx_nat_splash_light': {
      bpStep(0.22, 0.38);
      const env = Math.min(1, t / 0.012) * Math.exp(-t * 6.5);
      const bubble = Math.sin(2 * Math.PI * (420 + 500 * Math.sin(t * 18)) * t) * Math.exp(-t * 10) * 0.25;
      L = (st.bpL * 0.85 + bubble) * env * 0.85;
      R = (st.bpR * 0.85 + bubble * 0.9) * env * 0.85;
      break;
    }
    case 'sfx_nat_pebble_plop': {
      const f = 380 + 720 * Math.pow(Math.min(1, t / 0.18), 0.7);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const plop = Math.sin(st.phaseA) * Math.exp(-t * 11) * 0.75;
      bpStep(0.2, 0.35);
      const spl = t > 0.08 ? st.bpL * Math.exp(-(t - 0.08) * 10) * 0.45 : 0;
      L = (plop + spl) * 0.85;
      R = (plop + spl * 0.92) * 0.85;
      break;
    }
    case 'sfx_nat_brook_burst': {
      const arch = Math.sin(Math.PI * progress);
      bpStep(0.18, 0.32);
      const mod = 0.65 + 0.35 * twoPi(5.5, t);
      L = st.bpL * arch * mod * 0.95;
      R = st.bpR * arch * (0.65 + 0.35 * twoPi(6.1, t + 0.4)) * 0.95;
      break;
    }
    case 'sfx_nat_thunder_distant': {
      lpStep(0.055);
      const env = Math.min(1, t / 0.35) * Math.exp(-t * 1.15);
      const mod = 0.62 + 0.38 * twoPi(2.6, t);
      L = st.lpL * 1.65 * env * mod * 0.9;
      R = st.lpR * 1.65 * env * (0.62 + 0.38 * twoPi(2.9, t + 0.6)) * 0.9;
      break;
    }
    case 'sfx_nat_thunder_roll': {
      lpStep(0.075);
      const env = Math.min(1, t / 0.18) * Math.exp(-t * 0.9);
      const mod = 0.55 + 0.45 * (0.5 * twoPi(3.2, t) + 0.5 * twoPi(6.8, t + 0.2));
      L = st.lpL * 1.7 * env * mod * 0.92;
      R = st.lpR * 1.7 * env * (0.55 + 0.45 * twoPi(3.6, t + 0.5)) * 0.92;
      break;
    }
    case 'sfx_nat_wind_gust': {
      const arch = Math.pow(Math.sin(Math.PI * progress), 1.3);
      bpStep(0.04 + 0.08 * arch, 0.16);
      L = st.bpL * 1.45 * arch * (0.7 + 0.3 * twoPi(1.4, t));
      R = st.bpR * 1.45 * arch * (0.7 + 0.3 * twoPi(1.6, t + 0.7));
      break;
    }
    case 'sfx_nat_leaf_rustle': {
      hpStep(0.76);
      const env = Math.sin(Math.PI * progress) * (0.55 + 0.45 * Math.abs(twoPi(9.5, t)));
      L = st.hpL * env * 0.52;
      R = st.hpR * env * 0.52;
      break;
    }
    case 'sfx_nat_branch_snap': {
      const env = Math.exp(-t * 36);
      hpStep(0.65);
      L = (st.hpL * 0.8 + twoPi(480, t) * Math.exp(-t * 28) * 0.45) * env * 0.9;
      R = L * 0.94;
      break;
    }
    case 'sfx_nat_bird_chirp': {
      const seg = t < 0.26 ? t : t >= 0.34 && t < 0.65 ? t - 0.34 : -1;
      if (seg >= 0) {
        const norm = seg / 0.28;
        const f = 2600 + 1800 * Math.sin(Math.PI * norm) + 260 * twoPi(32, seg);
        st.phaseA += (2 * Math.PI * f) / safeRate;
        const env = Math.sin(Math.PI * Math.min(1, norm));
        L = Math.sin(st.phaseA) * env * 0.52;
        R = L * 0.9;
      }
      break;
    }
    case 'sfx_nat_owl_hoot': {
      const p1 = t < 0.32 ? t / 0.32 : -1;
      const p2 = t >= 0.52 && t < 1.15 ? (t - 0.52) / 0.63 : -1;
      const active = p1 >= 0 ? p1 : p2;
      if (active >= 0) {
        const env = Math.sin(Math.PI * active);
        const f = p1 >= 0 ? 415 - 35 * active : 395 - 50 * active;
        L = (0.85 * twoPi(f, t) + 0.12 * twoPi(f * 2, t)) * env * 0.68;
        R = L * 0.95;
      }
      break;
    }
    case 'sfx_nat_cricket_chirp': {
      const pulse = Math.floor(t * 22) % 3 === 0 ? 1 : 0.08;
      const env = Math.sin(Math.PI * progress) * pulse;
      L = (twoPi(4250, t) * 0.65 + twoPi(4310, t) * 0.35) * env * 0.32;
      R = L * 0.9;
      break;
    }
    case 'sfx_nat_fire_crackle': {
      lpStep(0.18);
      const pop = st.rng() > 0.996 ? (st.rng() * 2 - 1) * 0.85 : 0;
      const env = Math.sin(Math.PI * progress);
      L = (st.lpL * 0.35 + pop) * env * 0.78;
      R = (st.lpR * 0.35 + pop * 0.85) * env * 0.78;
      break;
    }
    case 'sfx_nat_campfire_pop': {
      const env = Math.exp(-t * 28);
      hpStep(0.75);
      L = (st.hpL * 0.8 + twoPi(680, t) * Math.exp(-t * 50) * 0.45) * env * 0.85;
      R = L;
      break;
    }
    case 'sfx_nat_wave_crash': {
      lpStep(0.08 + 0.2 * Math.pow(Math.sin(Math.PI * progress), 2));
      const arch = Math.pow(Math.sin(Math.PI * Math.min(1, progress * 1.1)), 1.5);
      L = st.lpL * 1.45 * arch * 0.85;
      R = st.lpR * 1.45 * arch * 0.85;
      break;
    }
    case 'sfx_nat_cave_drip': {
      const f = 820 + 680 * (1 - Math.exp(-t * 24));
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const d0 = Math.sin(st.phaseA) * Math.exp(-t * 16) * 0.72;
      const d1 = t > 0.22 ? twoPi(1180, t - 0.22) * Math.exp(-(t - 0.22) * 5.2) * 0.28 : 0;
      const d2 = t > 0.52 ? twoPi(1180, t - 0.52) * Math.exp(-(t - 0.52) * 4.0) * 0.14 : 0;
      L = d0 + d1 + d2;
      R = d0 + d1 * 0.82 + d2 * 1.1;
      break;
    }
    case 'sfx_nat_breeze_burst': {
      const arch = Math.pow(Math.sin(Math.PI * progress), 1.2);
      bpStep(0.1 + 0.15 * progress, 0.2);
      L = st.bpL * arch * 0.9;
      R = st.bpR * arch * 0.92;
      break;
    }

    // ---- Foley (18) ----
    case 'sfx_fol_page_turn': {
      const arch = Math.pow(Math.sin(Math.PI * progress), 1.3);
      hpStep(0.7 + 0.15 * progress);
      const crinkle = 0.6 + 0.4 * Math.abs(twoPi(16, t));
      L = st.hpL * arch * crinkle * 0.62 * (1 - 0.35 * progress);
      R = st.hpR * arch * crinkle * 0.62 * (0.65 + 0.35 * progress);
      break;
    }
    case 'sfx_fol_book_close': {
      const f = 95 + 140 * Math.exp(-t * 28);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      lpStep(0.28);
      L = (Math.sin(st.phaseA) * 0.55 + st.lpL * 0.6) * Math.exp(-t * 14) * 0.9;
      R = L;
      break;
    }
    case 'sfx_fol_pen_scratch': {
      hpStep(0.84);
      const stroke = 0.3 + 0.7 * Math.abs(twoPi(8.5, t));
      L = st.hpL * Math.sin(Math.PI * progress) * stroke * 0.38;
      R = st.hpR * Math.sin(Math.PI * progress) * stroke * 0.38;
      break;
    }
    case 'sfx_fol_chalk_write': {
      bpStep(0.35, 0.62);
      const stroke = 0.4 + 0.6 * Math.abs(twoPi(11, t));
      L = st.bpL * Math.sin(Math.PI * progress) * stroke * 0.55;
      R = st.bpR * Math.sin(Math.PI * progress) * stroke * 0.55;
      break;
    }
    case 'sfx_fol_keyboard_tap': {
      const k1 = t < 0.08 ? (wL * 0.5 + twoPi(1250, t) * 0.45) * Math.exp(-t * 70) : 0;
      const dt = t - 0.14;
      const k2 = dt >= 0 ? (wR * 0.5 + twoPi(1420, dt) * 0.45) * Math.exp(-dt * 70) : 0;
      L = (k1 + k2) * 0.85;
      R = L;
      break;
    }
    case 'sfx_fol_step_wood': {
      const s1 = t < 0.25 ? (twoPi(135, t) * 0.65 + wL * 0.35) * Math.exp(-t * 22) : 0;
      const dt = t - 0.38;
      const s2 = dt >= 0 ? (twoPi(120, dt) * 0.65 + wR * 0.35) * Math.exp(-dt * 22) : 0;
      L = (s1 + s2) * 0.88;
      R = (s1 * 0.9 + s2) * 0.88;
      break;
    }
    case 'sfx_fol_step_gravel': {
      hpStep(0.68);
      const stepEnv = (t < 0.32 ? Math.sin(Math.PI * (t / 0.32)) : 0) + (t >= 0.42 && t < 0.78 ? Math.sin(Math.PI * ((t - 0.42) / 0.36)) : 0);
      L = st.hpL * stepEnv * 0.52;
      R = st.hpR * stepEnv * 0.52;
      break;
    }
    case 'sfx_fol_cloth_rustle': {
      bpStep(0.18, 0.4);
      const env = Math.sin(Math.PI * progress) * (0.5 + 0.5 * twoPi(6, t));
      L = st.bpL * env * 0.75;
      R = st.bpR * env * 0.75;
      break;
    }
    case 'sfx_fol_silk_swipe': {
      hpStep(0.86);
      const arch = Math.pow(Math.sin(Math.PI * progress), 1.4);
      L = st.hpL * arch * 0.44 * (1 - 0.4 * progress);
      R = st.hpR * arch * 0.44 * (0.6 + 0.4 * progress);
      break;
    }
    case 'sfx_fol_stone_slide': {
      lpStep(0.14);
      const env = Math.sin(Math.PI * progress);
      const grit = 0.75 + 0.25 * twoPi(28, t);
      L = (st.lpL * 1.15 + twoPi(165, t) * 0.14) * env * grit * 0.82;
      R = (st.lpR * 1.15 + twoPi(170, t) * 0.14) * env * grit * 0.82;
      break;
    }
    case 'sfx_fol_door_creak': {
      const f = 190 + 145 * Math.sin(Math.PI * progress) + 38 * twoPi(14, t);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const env = Math.sin(Math.PI * progress) * (0.55 + 0.45 * Math.abs(twoPi(9, t)));
      L = (Math.sign(Math.sin(st.phaseA)) * 0.3 + Math.sin(st.phaseA) * 0.5 + Math.sin(st.phaseA * 2) * 0.2) * env * 0.55;
      R = L * 0.94;
      break;
    }
    case 'sfx_fol_door_latch': {
      const k1 = (wL * 0.55 + twoPi(1950, t) * 0.35) * Math.exp(-t * 60);
      const dt = t - 0.12;
      const k2 = dt >= 0 ? (wR * 0.4 + twoPi(820, dt) * 0.5) * Math.exp(-dt * 42) : 0;
      L = (k1 + k2) * 0.85;
      R = L;
      break;
    }
    case 'sfx_fol_wood_knock_single': {
      L = (0.72 * twoPi(640, t) + 0.28 * twoPi(1020, t)) * Math.exp(-t * 32) * 0.88;
      R = L;
      break;
    }
    case 'sfx_fol_woodblock_double': {
      const k1 = twoPi(920, t) * Math.exp(-t * 36);
      const dt = t - 0.18;
      const k2 = dt >= 0 ? twoPi(1150, dt) * Math.exp(-dt * 34) : 0;
      L = (k1 + k2) * 0.82;
      R = L;
      break;
    }
    case 'sfx_fol_cork_pop': {
      const f = 320 + 1100 * Math.pow(progress, 0.5);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const env = Math.sin(Math.PI * progress) * Math.exp(-t * 6);
      L = (Math.sin(st.phaseA) * 0.72 + wL * Math.exp(-t * 48) * 0.35) * env * 0.9;
      R = L;
      break;
    }
    case 'sfx_fol_zipper_zip': {
      const teeth = 0.5 + 0.5 * Math.sign(twoPi(42 + 65 * progress, t));
      hpStep(0.76);
      L = st.hpL * teeth * Math.sin(Math.PI * progress) * 0.58;
      R = st.hpR * teeth * Math.sin(Math.PI * progress) * 0.58;
      break;
    }
    case 'sfx_fol_coin_flip': {
      const s = bellPartialMix(t, 3136, [1, 1.58, 2.34], [0.55, 0.3, 0.18], [3.5, 5.2, 7.5]);
      const spin = 0.65 + 0.35 * twoPi(22, t);
      L = s * spin * 0.68;
      R = s * (0.65 + 0.35 * twoPi(22, t + 0.25)) * 0.68;
      break;
    }
    case 'sfx_fol_leather_creak': {
      const f = 140 + 80 * twoPi(7.5, t);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      bpStep(0.18, 0.35);
      L = (st.bpL * 0.6 + Math.sin(st.phaseA) * 0.25) * Math.sin(Math.PI * progress) * 0.7;
      R = L;
      break;
    }

    // ---- Percussion & Daf (16) ----
    case 'sfx_perc_daf_hit': {
      const f = 88 + 65 * Math.exp(-t * 22);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      lpStep(0.2);
      const body = (Math.sin(st.phaseA) * 0.78 + Math.sin(st.phaseA * 1.98) * 0.18) * Math.exp(-t * 3.8);
      const jingle = t < 0.4 ? wR * Math.exp(-t * 14) * 0.12 : 0;
      L = (body + st.lpL * Math.exp(-t * 28) * 0.35 + jingle) * 0.88;
      R = (body + st.lpR * Math.exp(-t * 28) * 0.35 + jingle * 1.2) * 0.88;
      break;
    }
    case 'sfx_perc_daf_rim': {
      hpStep(0.75);
      const slap = twoPi(380, t) * Math.exp(-t * 26) * 0.55;
      const rings = st.hpL * Math.exp(-t * 9.5) * 0.42;
      L = (slap + rings) * 0.85;
      R = (slap + st.hpR * Math.exp(-t * 9.5) * 0.42) * 0.85;
      break;
    }
    case 'sfx_perc_darbuka_doum': {
      const f = 76 + 110 * Math.exp(-t * 26);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      L = (Math.sin(st.phaseA) * 0.85 + wL * Math.exp(-t * 60) * 0.25) * Math.exp(-t * 5.2) * 0.9;
      R = L;
      break;
    }
    case 'sfx_perc_darbuka_tek': {
      hpStep(0.65);
      L = (twoPi(920, t) * Math.exp(-t * 30) * 0.58 + st.hpL * Math.exp(-t * 42) * 0.5) * 0.85;
      R = L;
      break;
    }
    case 'sfx_perc_bendir_warm': {
      const f = 98 + 45 * Math.exp(-t * 18);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const buzz = 0.85 + 0.15 * twoPi(46, t);
      L = Math.sin(st.phaseA) * buzz * Math.exp(-t * 3.1) * 0.86;
      R = L;
      break;
    }
    case 'sfx_perc_shaker_burst': {
      hpStep(0.82);
      const env = Math.sin(Math.PI * progress) * (0.55 + 0.45 * twoPi(18, t));
      L = st.hpL * env * 0.55;
      R = st.hpR * env * 0.55;
      break;
    }
    case 'sfx_perc_tambourine_shake': {
      hpStep(0.85);
      const env = Math.exp(-t * 3.6) * (0.5 + 0.5 * Math.abs(twoPi(16, t)));
      L = (st.hpL * 0.55 + bellPartialMix(t, 4400, [1, 1.37], [0.16, 0.1], [6, 8])) * env * 0.72;
      R = (st.hpR * 0.55 + bellPartialMix(t, 4460, [1, 1.37], [0.16, 0.1], [6, 8])) * env * 0.72;
      break;
    }
    case 'sfx_perc_tabla_tap': {
      const f = 220 + 160 * Math.exp(-t * 18);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      L = (Math.sin(st.phaseA) * 0.72 + Math.sin(st.phaseA * 2.02) * 0.25) * Math.exp(-t * 6.8) * 0.85;
      R = L;
      break;
    }
    case 'sfx_perc_bamboo_clack': {
      L = (0.68 * twoPi(520, t) + 0.32 * twoPi(1180, t)) * Math.exp(-t * 24) * 0.86;
      R = L;
      break;
    }
    case 'sfx_perc_claves_double': {
      const c1 = (twoPi(2150, t) * 0.7 + twoPi(3400, t) * 0.25) * Math.exp(-t * 38);
      const dt = t - 0.18;
      const c2 = dt >= 0 ? (twoPi(2150, dt) * 0.7 + twoPi(3400, dt) * 0.25) * Math.exp(-dt * 36) : 0;
      L = (c1 + c2) * 0.74;
      R = L;
      break;
    }
    case 'sfx_perc_maraca_flick': {
      hpStep(0.84);
      L = st.hpL * Math.exp(-t * 18) * 0.62;
      R = st.hpR * Math.exp(-t * 18) * 0.62;
      break;
    }
    case 'sfx_perc_cymbal_swell': {
      hpStep(0.76);
      const env = Math.pow(progress, 2.2) * (t > durationSec - 0.12 ? Math.max(0, (durationSec - t) / 0.12) : 1);
      const shim = (twoPi(3400, t) + twoPi(4720, t) + twoPi(6180, t)) * 0.08;
      L = (st.hpL * 0.52 + shim) * env * 0.82;
      R = (st.hpR * 0.52 + shim * 0.95) * env * 0.82;
      break;
    }
    case 'sfx_perc_hihat_crisp': {
      hpStep(0.88);
      L = st.hpL * Math.exp(-t * 24) * 0.65;
      R = st.hpR * Math.exp(-t * 24) * 0.65;
      break;
    }
    case 'sfx_perc_snare_snap': {
      hpStep(0.72);
      const body = twoPi(195, t) * Math.exp(-t * 28) * 0.55;
      const wire = st.hpL * Math.exp(-t * 18) * 0.6;
      L = (body + wire) * 0.85;
      R = (body + st.hpR * Math.exp(-t * 18) * 0.6) * 0.85;
      break;
    }
    case 'sfx_perc_frame_roll': {
      const env = Math.sin(Math.PI * progress);
      const stroke = Math.abs(twoPi(16, t));
      const f = 92 + 30 * stroke;
      st.phaseA += (2 * Math.PI * f) / safeRate;
      lpStep(0.2);
      L = (Math.sin(st.phaseA) * 0.55 + st.lpL * 0.45) * env * (0.4 + 0.6 * stroke) * 0.85;
      R = (Math.sin(st.phaseA) * 0.55 + st.lpR * 0.45) * env * (0.4 + 0.6 * stroke) * 0.85;
      break;
    }
    case 'sfx_perc_tom_deep': {
      const f = 78 + 90 * Math.exp(-t * 20);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      L = Math.sin(st.phaseA) * Math.exp(-t * 4.5) * 0.9;
      R = L;
      break;
    }

    // ---- Tension (16) ----
    case 'sfx_tens_heartbeat_single': {
      const f = 46 + 44 * Math.exp(-t * 22);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      L = Math.sin(st.phaseA) * Math.exp(-t * 7.5) * 0.92;
      R = L;
      break;
    }
    case 'sfx_tens_heartbeat_double': {
      const h1 = t < 0.3 ? Math.sin(2 * Math.PI * (52 + 35 * Math.exp(-t * 20)) * t) * Math.exp(-t * 9) : 0;
      const dt = t - 0.24;
      const h2 = dt >= 0 ? Math.sin(2 * Math.PI * (44 + 28 * Math.exp(-dt * 20)) * dt) * Math.exp(-dt * 7.5) * 0.8 : 0;
      L = (h1 + h2) * 0.92;
      R = L;
      break;
    }
    case 'sfx_tens_pulse_low': {
      const beat = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * twoPi(2.5, t), 3);
      const env = Math.sin(Math.PI * progress);
      L = (twoPi(55, t) * 0.75 + twoPi(110, t) * 0.25) * beat * env * 0.85;
      R = L;
      break;
    }
    case 'sfx_tens_clock_tick': {
      const t1 = (twoPi(1900, t) * 0.6 + wL * 0.35) * Math.exp(-t * 85);
      const dt = t - 0.5;
      const t2 = dt >= 0 ? (twoPi(1520, dt) * 0.6 + wR * 0.35) * Math.exp(-dt * 85) : 0;
      L = (t1 + t2) * 0.82;
      R = L;
      break;
    }
    case 'sfx_tens_stopwatch_run': {
      let s = 0;
      for (let k = 0; k < 4; k++) {
        const dt = t - k * 0.25;
        if (dt >= 0) {
          s += (twoPi(k === 3 ? 2200 : 1760, dt) * 0.65 + wL * 0.25) * Math.exp(-dt * 55);
        }
      }
      L = s * 0.76;
      R = L;
      break;
    }
    case 'sfx_tens_suspense_swell': {
      const env = Math.pow(progress, 1.8) * (t > durationSec - 0.08 ? Math.max(0, (durationSec - t) / 0.08) : 1);
      const sL = twoPi(110, t) * 0.4 + twoPi(116.54, t) * 0.35 + twoPi(220, t) * 0.2;
      const sR = twoPi(110.5, t) * 0.4 + twoPi(116.8, t) * 0.35 + twoPi(221, t) * 0.2;
      L = sL * env * 0.72;
      R = sR * env * 0.72;
      break;
    }
    case 'sfx_tens_dark_drone_hit': {
      const env = Math.min(1, t / 0.03) * Math.exp(-t * 1.15);
      const sL = twoPi(55, t) * 0.55 + twoPi(82.4, t) * 0.28 + twoPi(58.3, t) * 0.22;
      const sR = twoPi(55.4, t) * 0.55 + twoPi(82.7, t) * 0.28 + twoPi(58.1, t) * 0.22;
      L = sL * env * 0.8;
      R = sR * env * 0.8;
      break;
    }
    case 'sfx_tens_eerie_scrape': {
      const f = 920 + 220 * twoPi(4.5, t) + 180 * progress;
      st.phaseA += (2 * Math.PI * f) / safeRate;
      bpStep(0.35, 0.5);
      const env = Math.sin(Math.PI * progress);
      L = (Math.sin(st.phaseA + 1.8 * twoPi(140, t)) * 0.42 + st.bpL * 0.38) * env * 0.62;
      R = (Math.sin(st.phaseA + 1.8 * twoPi(143, t)) * 0.42 + st.bpR * 0.38) * env * 0.62;
      break;
    }
    case 'sfx_tens_static_burst': {
      const env = Math.sin(Math.PI * progress);
      hpStep(0.45);
      L = st.hpL * env * 0.55;
      R = st.hpR * env * 0.55;
      break;
    }
    case 'sfx_tens_radio_tune': {
      const env = Math.sin(Math.PI * progress);
      const f = 700 + 1800 * Math.abs(twoPi(2.2, t));
      st.phaseA += (2 * Math.PI * f) / safeRate;
      bpStep(0.28, 0.42);
      L = (st.bpL * 0.55 + Math.sin(st.phaseA) * 0.16) * env * 0.72;
      R = (st.bpR * 0.55 + Math.sin(st.phaseA) * 0.16) * env * 0.72;
      break;
    }
    case 'sfx_tens_tape_stop': {
      const rate = Math.max(0.05, 1 - Math.pow(progress, 1.35));
      st.phaseA += (2 * Math.PI * (440 * rate)) / safeRate;
      const env = 1 - Math.pow(progress, 3);
      L = (Math.sin(st.phaseA) * 0.55 + Math.sin(st.phaseA * 1.5) * 0.3 + Math.sin(st.phaseA * 2) * 0.15) * env * 0.78;
      R = L;
      break;
    }
    case 'sfx_tens_vinyl_scratch': {
      const f = 220 + 680 * Math.sin(2 * Math.PI * 3.0 * progress);
      st.phaseA += (2 * Math.PI * Math.abs(f)) / safeRate;
      const env = Math.sin(Math.PI * progress);
      hpStep(0.5);
      L = (Math.sin(st.phaseA) * 0.55 + st.hpL * 0.25) * env * 0.72;
      R = L;
      break;
    }
    case 'sfx_tens_pause_drop': {
      const f = 460 * Math.exp(-t * 4.5) + 42;
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const env = Math.min(1, t / 0.015) * Math.exp(-t * 3.5);
      L = Math.sin(st.phaseA) * env * 0.85;
      R = L;
      break;
    }
    case 'sfx_tens_slow_bow_rise': {
      const env = Math.pow(progress, 1.7) * (t > durationSec - 0.1 ? Math.max(0, (durationSec - t) / 0.1) : 1);
      const f = 196 + 130 * progress;
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const saw = 2 * ((st.phaseA / (2 * Math.PI)) % 1) - 1;
      st.lpL = st.lpL * 0.86 + saw * 0.14;
      L = st.lpL * env * 0.9;
      R = st.lpL * (0.9 + 0.1 * twoPi(4.5, t)) * env * 0.9;
      break;
    }
    case 'sfx_tens_deep_creak': {
      const f = 78 + 42 * twoPi(5.5, t);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      const env = Math.sin(Math.PI * progress) * (0.55 + 0.45 * Math.abs(twoPi(11, t)));
      L = (Math.sin(st.phaseA) * 0.6 + Math.sin(st.phaseA * 3) * 0.25) * env * 0.72;
      R = L;
      break;
    }
    case 'sfx_tens_sub_tremolo': {
      const env = Math.sin(Math.PI * progress);
      const trem = 0.4 + 0.6 * (0.5 + 0.5 * twoPi(12, t));
      L = twoPi(62, t) * env * trem * 0.82;
      R = twoPi(63.5, t) * env * trem * 0.82;
      break;
    }

    // ---- Acoustic / Strings / Wood (14) ----
    case 'sfx_acou_oud_low': {
      L = bellPartialMix(t, 146.83, [1, 2, 3, 4, 5], [0.65, 0.35, 0.2, 0.1, 0.05], [2.4, 3.8, 5.4, 7.2, 9.5]) * 0.82;
      R = L * 0.94;
      break;
    }
    case 'sfx_acou_oud_high': {
      L = bellPartialMix(t, 293.66, [1, 2, 3, 4], [0.62, 0.32, 0.18, 0.09], [2.8, 4.4, 6.2, 8.8]) * 0.78;
      R = L * 0.96;
      break;
    }
    case 'sfx_acou_harp_arpeggio': {
      const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
      for (let k = 0; k < notes.length; k++) {
        const dt = t - k * 0.085;
        if (dt >= 0) {
          const n = bellPartialMix(dt, notes[k], [1, 2, 3], [0.55, 0.2, 0.08], [2.8, 4.5, 6.8]);
          L += n * (1 - k * 0.12) * 0.45;
          R += n * (0.52 + k * 0.12) * 0.45;
        }
      }
      break;
    }
    case 'sfx_acou_harp_single': {
      L = bellPartialMix(t, 523.25, [1, 2, 3], [0.68, 0.22, 0.08], [2.5, 4.5, 7.2]) * 0.78;
      R = bellPartialMix(t, 524.0, [1, 2, 3], [0.68, 0.22, 0.08], [2.5, 4.5, 7.2]) * 0.78;
      break;
    }
    case 'sfx_acou_koto_pluck': {
      const pitchBend = 1 + 0.04 * Math.exp(-t * 14);
      L = bellPartialMix(t, 329.63 * pitchBend, [1, 2, 3.01, 4.02], [0.58, 0.34, 0.2, 0.12], [3.2, 4.8, 6.5, 9.0]) * 0.78;
      R = L * 0.96;
      break;
    }
    case 'sfx_acou_guitar_harmonic': {
      L = bellPartialMix(t, 1318.5, [1, 2], [0.75, 0.12], [2.2, 4.8]) * Math.min(1, t / 0.01) * 0.72;
      R = bellPartialMix(t, 1320.0, [1, 2], [0.75, 0.12], [2.2, 4.8]) * Math.min(1, t / 0.01) * 0.72;
      break;
    }
    case 'sfx_acou_pizzicato_pop': {
      L = bellPartialMix(t, 392, [1, 2, 3], [0.7, 0.25, 0.1], [9.5, 14, 20]) * 0.85;
      R = L;
      break;
    }
    case 'sfx_acou_piano_low_hit': {
      L = bellPartialMix(t, 110, [1, 2, 3, 4], [0.68, 0.3, 0.14, 0.06], [1.6, 2.5, 3.8, 5.4]) * Math.min(1, t / 0.012) * 0.86;
      R = bellPartialMix(t, 110.4, [1, 2, 3, 4], [0.68, 0.3, 0.14, 0.06], [1.6, 2.5, 3.8, 5.4]) * Math.min(1, t / 0.012) * 0.86;
      break;
    }
    case 'sfx_acou_piano_soft_chord': {
      const chord = [261.63, 329.63, 392.0];
      for (let k = 0; k < chord.length; k++) {
        L += bellPartialMix(t, chord[k], [1, 2, 3], [0.32, 0.1, 0.04], [1.5, 2.8, 4.4]);
        R += bellPartialMix(t, chord[k] * 1.0015, [1, 2, 3], [0.32, 0.1, 0.04], [1.5, 2.8, 4.4]);
      }
      const att = Math.min(1, t / 0.03);
      L *= att * 0.8;
      R *= att * 0.8;
      break;
    }
    case 'sfx_acou_flute_breath': {
      const env = Math.sin(Math.PI * progress);
      bpStep(0.24, 0.38);
      const vib = 1 + 0.008 * twoPi(5.2, t);
      L = (twoPi(587.33 * vib, t) * 0.55 + st.bpL * 0.24) * env * 0.72;
      R = (twoPi(587.33 * vib, t) * 0.55 + st.bpR * 0.24) * env * 0.72;
      break;
    }
    case 'sfx_acou_ney_sigh': {
      const env = Math.pow(Math.sin(Math.PI * progress), 1.35);
      bpStep(0.18, 0.32);
      const f = 440 - 24 * progress + 3.5 * twoPi(4.2, t);
      st.phaseA += (2 * Math.PI * f) / safeRate;
      L = (Math.sin(st.phaseA) * 0.5 + st.bpL * 0.3) * env * 0.76;
      R = (Math.sin(st.phaseA) * 0.5 + st.bpR * 0.3) * env * 0.76;
      break;
    }
    case 'sfx_acou_kalimba_note': {
      L = bellPartialMix(t, 523.25, [1, 3.01, 5.8], [0.7, 0.16, 0.06], [4.0, 9.5, 16]) * 0.82;
      R = L * 0.96;
      break;
    }
    case 'sfx_acou_marimba_double': {
      const m1 = bellPartialMix(t, 440, [1, 3.98], [0.7, 0.18], [7.5, 14]);
      const dt = t - 0.16;
      const m2 = dt >= 0 ? bellPartialMix(dt, 587.33, [1, 3.98], [0.72, 0.18], [6.5, 12]) : 0;
      L = (m1 + m2) * 0.8;
      R = L;
      break;
    }
    case 'sfx_acou_celesta_sparkle': {
      const freqs = [1567.98, 1975.53, 2349.32];
      for (let k = 0; k < freqs.length; k++) {
        const dt = t - k * 0.11;
        if (dt >= 0) {
          const n = bellPartialMix(dt, freqs[k], [1, 2], [0.55, 0.16], [4.2, 6.8]);
          L += n * (0.9 - k * 0.12) * 0.6;
          R += n * (0.66 + k * 0.12) * 0.6;
        }
      }
      break;
    }

    // ---- Shimmers & Reveals (12) ----
    case 'sfx_shim_golden_halo': {
      const env = Math.pow(Math.sin(Math.PI * progress), 1.3);
      L = (twoPi(392, t) * 0.28 + twoPi(587.33, t) * 0.24 + twoPi(783.99, t) * 0.2 + twoPi(1174.66, t) * 0.12) * env * 0.82;
      R = (twoPi(393.5, t) * 0.28 + twoPi(589, t) * 0.24 + twoPi(786, t) * 0.2 + twoPi(1177, t) * 0.12) * env * 0.82;
      break;
    }
    case 'sfx_shim_starlight_twinkle': {
      const freqs = [2093, 2637, 3136, 3520, 4186];
      for (let k = 0; k < freqs.length; k++) {
        const dt = t - k * 0.12;
        if (dt >= 0) {
          const n = twoPi(freqs[k], dt) * Math.exp(-dt * 5.2);
          L += n * (k % 2 === 0 ? 0.45 : 0.22);
          R += n * (k % 2 === 0 ? 0.22 : 0.45);
        }
      }
      L *= 0.65;
      R *= 0.65;
      break;
    }
    case 'sfx_shim_aurora_sweep': {
      const env = Math.pow(Math.sin(Math.PI * progress), 1.4);
      bpStep(0.1 + 0.22 * progress, 0.2);
      const pad = twoPi(440 + 110 * progress, t) * 0.22 + twoPi(659.25 + 165 * progress, t) * 0.18;
      L = (pad + st.bpL * 0.45) * env * 0.82;
      R = (twoPi(442 + 110 * progress, t) * 0.22 + twoPi(661 + 165 * progress, t) * 0.18 + st.bpR * 0.45) * env * 0.82;
      break;
    }
    case 'sfx_shim_dust_sparkle': {
      const env = Math.sin(Math.PI * progress);
      hpStep(0.88);
      const spark = twoPi(3200 + 900 * Math.sin(t * 23), t) * (0.5 + 0.5 * twoPi(19, t)) * 0.18;
      L = (st.hpL * 0.25 + spark) * env * 0.72;
      R = (st.hpR * 0.25 + spark * 0.9) * env * 0.72;
      break;
    }
    case 'sfx_shim_angelic_puff': {
      const env = Math.pow(Math.sin(Math.PI * progress), 1.25);
      L = (twoPi(523.25, t) * 0.26 + twoPi(659.25, t) * 0.24 + twoPi(783.99, t) * 0.22 + twoPi(1046.5, t) * 0.14) * env * 0.85;
      R = (twoPi(524.8, t) * 0.26 + twoPi(661.0, t) * 0.24 + twoPi(785.5, t) * 0.22 + twoPi(1048.5, t) * 0.14) * env * 0.85;
      break;
    }
    case 'sfx_shim_prism_gliss': {
      const freqs = [1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];
      for (let k = 0; k < freqs.length; k++) {
        const dt = t - k * 0.06;
        if (dt >= 0) {
          const n = twoPi(freqs[k], dt) * Math.exp(-dt * 6.5);
          L += n * (1 - k * 0.1) * 0.4;
          R += n * (0.4 + k * 0.1) * 0.4;
        }
      }
      break;
    }
    case 'sfx_shim_mist_reveal': {
      const env = Math.pow(Math.sin(Math.PI * progress), 1.35);
      lpStep(0.06 + 0.42 * progress);
      const tone = twoPi(293.66, t) * 0.2 + twoPi(440, t) * 0.18;
      L = (st.lpL * 0.72 + tone) * env * 0.85;
      R = (st.lpR * 0.72 + tone) * env * 0.85;
      break;
    }
    case 'sfx_shim_sunbeam_bloom': {
      const env = Math.pow(progress, 0.8) * Math.pow(1 - progress, 0.9) * 2.2;
      const att = Math.min(1, env);
      L = (twoPi(349.23, t) * 0.26 + twoPi(523.25, t) * 0.22 + twoPi(698.46, t) * 0.18 + twoPi(1046.5, t) * 0.1) * att * 0.82;
      R = (twoPi(350.6, t) * 0.26 + twoPi(524.8, t) * 0.22 + twoPi(700.2, t) * 0.18 + twoPi(1048.5, t) * 0.1) * att * 0.82;
      break;
    }
    case 'sfx_shim_diamond_ping': {
      L = bellPartialMix(t, 2793.83, [1, 1.5, 2.01], [0.6, 0.24, 0.14], [2.4, 3.8, 5.6]) * 0.68;
      R = bellPartialMix(t, 2797.5, [1, 1.5, 2.01], [0.6, 0.24, 0.14], [2.4, 3.8, 5.6]) * 0.68;
      break;
    }
    case 'sfx_shim_pearl_cascade': {
      const freqs = [1396.9, 1568, 1760, 2093, 2349.3, 2793.8];
      for (let k = 0; k < freqs.length; k++) {
        const dt = t - k * 0.075;
        if (dt >= 0) {
          const n = bellPartialMix(dt, freqs[k], [1, 2], [0.55, 0.14], [6, 9]);
          L += n * 0.34;
          R += n * (k % 2 === 0 ? 0.28 : 0.4);
        }
      }
      break;
    }
    case 'sfx_shim_echo_halo': {
      for (let e = 0; e < 3; e++) {
        const dt = t - e * 0.34;
        if (dt >= 0) {
          const amp = Math.pow(0.55, e);
          const n = bellPartialMix(dt, 987.77, [1, 2], [0.6, 0.18], [3.6, 6.0]) * amp;
          L += n * (e % 2 === 0 ? 0.82 : 0.56);
          R += n * (e % 2 === 0 ? 0.56 : 0.82);
        }
      }
      break;
    }
    case 'sfx_shim_dawn_chord': {
      const env = Math.pow(Math.sin(Math.PI * progress), 1.15);
      L = (twoPi(220, t) * 0.28 + twoPi(329.63, t) * 0.24 + twoPi(440, t) * 0.22 + twoPi(659.25, t) * 0.14) * env * 0.85;
      R = (twoPi(220.8, t) * 0.28 + twoPi(330.6, t) * 0.24 + twoPi(441.5, t) * 0.22 + twoPi(661.2, t) * 0.14) * env * 0.85;
      break;
    }

    // ---- Breath & Vocal Textures (8) ----
    case 'sfx_brth_deep_inhale': {
      const env = Math.pow(progress, 1.3) * (t > durationSec - 0.18 ? Math.max(0, (durationSec - t) / 0.18) : 1);
      bpStep(0.1 + 0.18 * progress, 0.24);
      L = st.bpL * env * 0.88;
      R = st.bpR * env * 0.88;
      break;
    }
    case 'sfx_brth_calm_exhale': {
      const env = Math.min(1, t / 0.15) * Math.exp(-t * 1.9);
      bpStep(0.16 * (1 - 0.55 * progress) + 0.04, 0.22);
      L = st.bpL * env * 0.85;
      R = st.bpR * env * 0.85;
      break;
    }
    case 'sfx_brth_vocal_hum_swell': {
      const env = Math.pow(Math.sin(Math.PI * progress), 1.35);
      const vib = 1 + 0.008 * twoPi(4.6, t);
      const f = 146.83 * vib;
      L = (twoPi(f, t) * 0.5 + twoPi(f * 2, t) * 0.25 + twoPi(f * 3, t) * 0.15 + twoPi(f * 4, t) * 0.08) * env * 0.78;
      R = (twoPi(f * 1.003, t) * 0.5 + twoPi(f * 2.003, t) * 0.25 + twoPi(f * 3.003, t) * 0.15) * env * 0.78;
      break;
    }
    case 'sfx_brth_choir_puff': {
      const env = Math.pow(Math.sin(Math.PI * progress), 1.4);
      L = (twoPi(261.63, t) * 0.24 + twoPi(329.63, t) * 0.22 + twoPi(392, t) * 0.2 + twoPi(523.25, t) * 0.12) * env * 0.8;
      R = (twoPi(263.1, t) * 0.24 + twoPi(331.0, t) * 0.22 + twoPi(393.5, t) * 0.2 + twoPi(525.0, t) * 0.12) * env * 0.8;
      break;
    }
    case 'sfx_brth_whisper_wind': {
      const env = Math.sin(Math.PI * progress);
      hpStep(0.7);
      bpStep(0.28, 0.35);
      L = (st.bpL * 0.65 + st.hpL * 0.2) * env * 0.72;
      R = (st.bpR * 0.65 + st.hpR * 0.2) * env * 0.72;
      break;
    }
    case 'sfx_brth_air_shimmer': {
      const env = Math.sin(Math.PI * progress);
      lpStep(0.14 + 0.2 * Math.sin(Math.PI * progress));
      L = st.lpL * env * 0.78;
      R = st.lpR * env * 0.78;
      break;
    }
    case 'sfx_brth_sub_vocal_pulse': {
      const env = Math.sin(Math.PI * progress);
      const pulse = 0.6 + 0.4 * twoPi(3.2, t);
      L = (twoPi(92, t) * 0.62 + twoPi(184, t) * 0.22) * env * pulse * 0.78;
      R = L;
      break;
    }
    case 'sfx_brth_meditative_ohm': {
      const env = Math.pow(Math.sin(Math.PI * progress), 1.2);
      const vib = 1 + 0.005 * twoPi(3.2, t);
      const f = 136.1 * vib;
      L = (twoPi(f, t) * 0.52 + twoPi(f * 2, t) * 0.24 + twoPi(f * 3, t) * 0.14 + twoPi(f * 5, t) * 0.08) * env * 0.76;
      R = (twoPi(f * 1.004, t) * 0.52 + twoPi(f * 2.004, t) * 0.24 + twoPi(f * 3.004, t) * 0.14 + twoPi(f * 5, t) * 0.08) * env * 0.76;
      break;
    }
  }

  return [L, R];
}

/**
 * Synthesizes deterministic, click-free, bounded stereo PCM samples for any of the 180 SFX presets.
 */
export function generateSfxSamples(
  sfxId: StudioSfxId,
  sampleRate = 44100
): { ch0: Float32Array; ch1: Float32Array; durationSec: number } {
  const preset = getSfxPresetById(sfxId) || STUDIO_SFX_PRESETS[0];
  const safeRate = Math.max(8000, Math.min(96000, Math.round(sampleRate)));
  const durationSec = preset.durationSec;
  const totalFrames = Math.max(Math.round(safeRate * 0.15), Math.round(safeRate * durationSec));
  const ch0 = new Float32Array(totalFrames);
  const ch1 = new Float32Array(totalFrames);

  const hash = hashString(sfxId);
  const st = {
    lpL: 0,
    lpR: 0,
    hpL: 0,
    hpR: 0,
    bpL: 0,
    bpR: 0,
    prevRawL: 0,
    prevRawR: 0,
    phaseA: 0,
    phaseB: 0,
    rng: seededNoiseRng(hash),
    hash,
  };

  for (let i = 0; i < totalFrames; i++) {
    const t = i / safeRate;
    const progress = t / durationSec;
    const wL = st.rng() * 2 - 1;
    const wR = st.rng() * 2 - 1;

    let L = 0;
    let R = 0;

    switch (sfxId) {
      // Original 40 exact recipes
      case 'sfx_vintage_alarm_bell': {
        const strikeHz = 22;
        const strikeLocal = (t * strikeHz) % 1;
        const strikeEnv = Math.exp(-strikeLocal * 12) * (t < 1.0 ? 1 : Math.exp(-(t - 1.0) * 14));
        const body = bellPartialMix(t, 1520, [1, 1.52, 2.13, 2.86], [0.55, 0.35, 0.25, 0.18], [2.2, 3.0, 4.2, 5.5]);
        L = body * (0.45 + 0.55 * strikeEnv) * 0.85;
        R = L;
        break;
      }
      case 'sfx_desk_bell_double': {
        const hit1 = bellPartialMix(t, 1840, [1, 2.0, 2.76, 3.65], [0.6, 0.35, 0.22, 0.15], [5.2, 7.0, 9.0, 12.0]);
        const t2 = t - 0.22;
        const hit2 = t2 >= 0 ? bellPartialMix(t2, 1840, [1, 2.0, 2.76, 3.65], [0.68, 0.4, 0.25, 0.16], [4.0, 5.5, 7.5, 10.0]) : 0;
        L = (hit1 + hit2) * 0.8;
        R = L * 0.96;
        break;
      }
      case 'sfx_school_bell_ring': {
        const mod = 0.55 + 0.45 * Math.abs(Math.sin(2 * Math.PI * 16 * t));
        const env = t < 1.05 ? Math.min(1, t / 0.015) : Math.exp(-(t - 1.05) * 9);
        const s = (0.55 * twoPi(1320, t) + 0.32 * twoPi(2015, t) + 0.22 * twoPi(2980, t) + 0.12 * twoPi(4120, t)) * mod * env * 0.72;
        L = s;
        R = s * (0.92 + 0.08 * twoPi(8, t));
        break;
      }
      case 'sfx_urgent_clock_ring': {
        const burst = (t >= 0 && t < 0.28) || (t >= 0.4 && t < 0.68) || (t >= 0.8 && t < 1.15);
        const env = burst ? 1 : 0.08;
        const clapper = 0.5 + 0.5 * Math.abs(Math.sin(2 * Math.PI * 24 * t));
        const tail = t > 1.1 ? Math.exp(-(t - 1.1) * 14) : 1;
        L = (0.55 * twoPi(1680, t) + 0.35 * twoPi(2520, t) + 0.2 * twoPi(3480, t)) * env * clapper * tail * 0.75;
        R = L;
        break;
      }
      case 'sfx_emergency_klaxon': {
        const pulse = t < 0.48 ? t : t >= 0.55 ? t - 0.55 : -1;
        if (pulse >= 0 && pulse < 0.48) {
          const pEnv = Math.min(1, pulse / 0.02) * Math.min(1, (0.48 - pulse) / 0.03);
          const f = 540 + 380 * (pulse / 0.48);
          st.phaseA += (2 * Math.PI * f) / safeRate;
          st.phaseB += (2 * Math.PI * (f * 1.01)) / safeRate;
          L = ((2 * ((st.phaseA / (2 * Math.PI)) % 1) - 1) * 0.45 + Math.sin(st.phaseA) * 0.55) * pEnv * 0.65;
          R = ((2 * ((st.phaseB / (2 * Math.PI)) % 1) - 1) * 0.45 + Math.sin(st.phaseB) * 0.55) * pEnv * 0.65;
        }
        break;
      }
      case 'sfx_digital_beep_triple': {
        const idx = t < 0.22 ? 0 : t >= 0.27 && t < 0.49 ? 1 : t >= 0.54 && t < 0.8 ? 2 : -1;
        if (idx >= 0) {
          const local = idx === 0 ? t : idx === 1 ? t - 0.27 : t - 0.54;
          const len = idx === 2 ? 0.26 : 0.21;
          const env = Math.min(1, local / 0.008) * Math.min(1, (len - local) / 0.015);
          const freq = idx === 2 ? 2640 : 2200;
          L = (0.72 * twoPi(freq, t) + 0.18 * twoPi(freq * 2, t)) * Math.max(0, env) * 0.7;
          R = L;
        }
        break;
      }
      case 'sfx_warning_siren_blip': {
        const half = t < 0.42 ? t : t >= 0.46 ? t - 0.46 : -1;
        if (half >= 0) {
          const f = 660 + (half / 0.42) * 920;
          st.phaseA += (2 * Math.PI * f) / safeRate;
          const env = Math.min(1, half / 0.015) * Math.exp(-half * 2.2);
          L = (0.75 * Math.sin(st.phaseA) + 0.2 * Math.sin(st.phaseA * 2)) * env * 0.75;
          R = L;
        }
        break;
      }
      case 'sfx_timer_buzzer': {
        const env = Math.min(1, t / 0.015) * Math.exp(-t * 2.8);
        const mod = 0.75 + 0.25 * twoPi(32, t);
        L = (0.45 * twoPi(440, t) + 0.35 * twoPi(587.33, t) + 0.25 * twoPi(880, t) + 0.15 * twoPi(1320, t)) * env * mod * 0.65;
        R = L;
        break;
      }
      case 'sfx_crystal_bell': {
        L = bellPartialMix(t, 1760, [1, 2.0, 3.01, 4.18], [0.62, 0.3, 0.18, 0.1], [3.2, 4.8, 6.5, 9.0]) * 0.82;
        R = bellPartialMix(t, 1763, [1, 2.0, 3.01, 4.18], [0.62, 0.3, 0.18, 0.1], [3.2, 4.8, 6.5, 9.0]) * 0.82;
        break;
      }
      case 'sfx_brass_chime': {
        L = bellPartialMix(t, 880, [1, 1.5, 2.41, 3.12], [0.65, 0.38, 0.24, 0.14], [2.4, 3.1, 4.4, 6.0]) * 0.78;
        R = bellPartialMix(t, 882, [1, 1.5, 2.41, 3.12], [0.65, 0.38, 0.24, 0.14], [2.4, 3.1, 4.4, 6.0]) * 0.78;
        break;
      }
      case 'sfx_elevator_ding_dong': {
        const ding = bellPartialMix(t, 783.99, [1, 2, 3], [0.65, 0.25, 0.1], [4.5, 6.5, 9.0]);
        const t2 = t - 0.32;
        const dong = t2 >= 0 ? bellPartialMix(t2, 659.25, [1, 2, 3], [0.68, 0.25, 0.1], [3.0, 4.8, 7.0]) : 0;
        L = (ding + dong) * 0.78;
        R = L;
        break;
      }
      case 'sfx_triple_chime_up': {
        const notes = [{ at: 0, f: 1046.5 }, { at: 0.16, f: 1318.5 }, { at: 0.32, f: 1567.98 }];
        for (const n of notes) {
          const dt = t - n.at;
          if (dt >= 0) {
            L += bellPartialMix(dt, n.f, [1, 2, 3.02], [0.55, 0.24, 0.12], [3.6, 5.2, 7.0]) * 0.68;
            R += bellPartialMix(dt, n.f * 1.002, [1, 2, 3.02], [0.55, 0.24, 0.12], [3.6, 5.2, 7.0]) * 0.68;
          }
        }
        break;
      }
      case 'sfx_temple_gong_mini': {
        const swell = Math.min(1, t / 0.035);
        const core = bellPartialMix(t, 220, [1, 1.41, 2.0, 2.83, 3.7], [0.6, 0.35, 0.25, 0.16, 0.1], [1.4, 2.0, 2.6, 3.4, 4.5]);
        L = core * swell * 0.85;
        R = core * swell * 0.83 * (0.95 + 0.05 * twoPi(3.2, t));
        break;
      }
      case 'sfx_tubular_bell_hit': {
        L = bellPartialMix(t, 523.25, [1, 1.98, 2.99, 4.02], [0.62, 0.34, 0.22, 0.12], [1.8, 2.6, 3.6, 5.2]) * 0.8;
        R = bellPartialMix(t, 524.5, [1, 1.98, 2.99, 4.02], [0.62, 0.34, 0.22, 0.12], [1.8, 2.6, 3.6, 5.2]) * 0.8;
        break;
      }
      case 'sfx_glass_harp_ting': {
        const env = Math.min(1, t / 0.01) * Math.exp(-t * 3.8);
        L = (0.72 * twoPi(2637, t) + 0.22 * twoPi(5274, t)) * env * 0.72;
        R = (0.72 * twoPi(2640, t) + 0.22 * twoPi(5280, t)) * env * 0.72;
        break;
      }
      case 'sfx_wind_chime_sparkle': {
        const freqs = [1760, 2093, 2349, 2637, 3136];
        for (let k = 0; k < freqs.length; k++) {
          const dt = t - k * 0.1;
          if (dt >= 0) {
            const note = bellPartialMix(dt, freqs[k], [1, 2.02], [0.55, 0.2], [4.2, 6.5]);
            L += note * (1 - k * 0.12) * 0.55;
            R += note * (0.52 + k * 0.12) * 0.55;
          }
        }
        break;
      }
      case 'sfx_sonar_ping': {
        const ping1 = bellPartialMix(t, 1120, [1, 2.0], [0.75, 0.15], [3.6, 7.0]);
        const tEcho = t - 0.36;
        const ping2 = tEcho >= 0 ? bellPartialMix(tEcho, 1120, [1, 2.0], [0.28, 0.06], [4.0, 8.0]) : 0;
        L = (ping1 + ping2) * 0.82;
        R = L;
        break;
      }
      case 'sfx_notif_pop_bright': {
        const f = t < 0.12 ? 680 + (t / 0.12) * 680 : 1360;
        st.phaseA += (2 * Math.PI * f) / safeRate;
        const env = Math.min(1, t / 0.006) * Math.exp(-t * 10.5);
        L = (0.75 * Math.sin(st.phaseA) + 0.2 * Math.sin(st.phaseA * 2)) * env * 0.8;
        R = L;
        break;
      }
      case 'sfx_radar_double_ping': {
        const p1 = bellPartialMix(t, 1680, [1, 2], [0.7, 0.2], [11.0, 14.0]);
        const t2 = t - 0.18;
        const p2 = t2 >= 0 ? bellPartialMix(t2, 2040, [1, 2], [0.75, 0.22], [8.5, 11.0]) : 0;
        L = (p1 + p2) * 0.8;
        R = L;
        break;
      }
      case 'sfx_hud_lock_on': {
        const steps = [
          { at: 0, dur: 0.06, f: 1400 },
          { at: 0.09, dur: 0.06, f: 1750 },
          { at: 0.18, dur: 0.06, f: 2100 },
          { at: 0.28, dur: 0.36, f: 2450 },
        ];
        let s = 0;
        for (const stp of steps) {
          const dt = t - stp.at;
          if (dt >= 0 && dt <= stp.dur) {
            const e = Math.min(1, dt / 0.005) * Math.exp(-dt * (stp.dur > 0.1 ? 8 : 26));
            s += (0.75 * twoPi(stp.f, dt) + 0.2 * twoPi(stp.f * 1.5, dt)) * e;
          }
        }
        L = s * 0.72;
        R = L;
        break;
      }
      case 'sfx_glass_tap': {
        const env = Math.min(1, t / 0.003) * Math.exp(-t * 22);
        L = (0.65 * twoPi(2280, t) + 0.25 * twoPi(4560, t) + 0.15 * wL * Math.exp(-t * 60)) * env * 0.8;
        R = L;
        break;
      }
      case 'sfx_message_chime': {
        const n1 = bellPartialMix(t, 880, [1, 2, 3], [0.55, 0.2, 0.08], [5.0, 7.0, 9.0]);
        const t2 = t - 0.13;
        const n2 = t2 >= 0 ? bellPartialMix(t2, 1174.66, [1, 2, 3], [0.6, 0.22, 0.09], [3.8, 5.5, 8.0]) : 0;
        L = (n1 + n2) * 0.76;
        R = L;
        break;
      }
      case 'sfx_camera_focus_beep': {
        const b1 = t < 0.09 ? Math.sin(2 * Math.PI * 2850 * t) * Math.min(1, t / 0.005) * Math.min(1, (0.09 - t) / 0.01) : 0;
        const t2 = t - 0.13;
        const b2 = t2 >= 0 && t2 < 0.12 ? Math.sin(2 * Math.PI * 3150 * t2) * Math.min(1, t2 / 0.005) * Math.min(1, (0.12 - t2) / 0.015) : 0;
        L = (b1 + b2) * 0.68;
        R = L;
        break;
      }
      case 'sfx_coin_spark': {
        const n1 = t < 0.11 ? twoPi(987.77, t) * Math.min(1, t / 0.005) * Math.exp(-t * 14) : 0;
        const t2 = t - 0.09;
        const n2 = t2 >= 0 ? (0.72 * twoPi(1318.51, t2) + 0.22 * twoPi(2637.02, t2)) * Math.min(1, t2 / 0.005) * Math.exp(-t2 * 6.5) : 0;
        L = (n1 + n2) * 0.72;
        R = L;
        break;
      }
      case 'sfx_whoosh_fast': {
        const arch = Math.sin(Math.PI * progress);
        const alpha = 0.08 + 0.45 * arch;
        st.lpL = st.lpL * (1 - alpha) + wL * alpha;
        st.lpR = st.lpR * (1 - alpha) + wR * alpha;
        L = st.lpL * arch * (0.5 + 0.6 * Math.cos(progress * Math.PI * 0.5)) * 0.95;
        R = st.lpR * arch * (0.5 + 0.6 * Math.sin(progress * Math.PI * 0.5)) * 0.95;
        break;
      }
      case 'sfx_whoosh_cinema': {
        const arch = Math.pow(Math.sin(Math.PI * progress), 1.3);
        st.lpL = st.lpL * 0.85 + wL * 0.15;
        st.lpR = st.lpR * 0.85 + wR * 0.15;
        const sub = twoPi(68 - 25 * progress, t) * 0.45;
        L = (st.lpL * 0.8 + sub) * arch * 0.92;
        R = (st.lpR * 0.8 + sub) * arch * 0.92;
        break;
      }
      case 'sfx_riser_tension': {
        const env = Math.pow(progress, 1.6) * (t > durationSec - 0.04 ? Math.max(0, (durationSec - t) / 0.04) : 1);
        const f = 140 * Math.pow(7, progress);
        st.phaseA += (2 * Math.PI * f) / safeRate;
        st.lpL = st.lpL * 0.7 + wL * 0.3;
        st.lpR = st.lpR * 0.7 + wR * 0.3;
        const tone = 0.55 * Math.sin(st.phaseA) + 0.25 * Math.sin(st.phaseA * 1.5);
        L = (tone + st.lpL * 0.55) * env * 0.82;
        R = (tone + st.lpR * 0.55) * env * 0.82;
        break;
      }
      case 'sfx_swoosh_reverse': {
        const rev = Math.pow(progress, 2.6) * (t > durationSec - 0.03 ? Math.max(0, (durationSec - t) / 0.03) : 1);
        st.lpL = st.lpL * 0.78 + wL * 0.22;
        st.lpR = st.lpR * 0.78 + wR * 0.22;
        const f = 220 + 1100 * progress * progress;
        st.phaseA += (2 * Math.PI * f) / safeRate;
        L = (st.lpL * 0.7 + Math.sin(st.phaseA) * 0.35) * rev * 0.9;
        R = (st.lpR * 0.7 + Math.sin(st.phaseA) * 0.35) * rev * 0.9;
        break;
      }
      case 'sfx_electric_zap': {
        const env = Math.min(1, t / 0.004) * Math.exp(-t * 11);
        const f = 2600 * Math.exp(-t * 14) + 180;
        st.phaseA += (2 * Math.PI * f) / safeRate;
        const fm = Math.sin(st.phaseA + 2.4 * twoPi(420, t));
        L = (fm * 0.7 + wL * 0.25) * env * 0.82;
        R = (fm * 0.7 + wR * 0.25) * env * 0.82;
        break;
      }
      case 'sfx_air_swipe_crisp': {
        const arch = Math.sin(Math.PI * progress);
        st.hpL = 0.82 * (st.hpL + wL - st.prevRawL);
        st.hpR = 0.82 * (st.hpR + wR - st.prevRawR);
        st.prevRawL = wL;
        st.prevRawR = wR;
        L = st.hpL * arch * (1 - progress * 0.55) * 0.75;
        R = st.hpR * arch * (0.45 + progress * 0.55) * 0.75;
        break;
      }
      case 'sfx_vinyl_spin_up': {
        const env = Math.sin(Math.PI * progress);
        const f = 180 + 1150 * Math.pow(progress, 1.5);
        st.phaseA += (2 * Math.PI * f) / safeRate;
        L = (0.65 * Math.sin(st.phaseA) + 0.25 * Math.sin(st.phaseA * 2) + 0.1 * Math.sin(st.phaseA * 3)) * env * 0.78;
        R = L;
        break;
      }
      case 'sfx_curtain_shimmer': {
        const env = Math.sin(Math.PI * progress);
        L = ((twoPi(1046.5, t) + 0.7 * twoPi(1318.5, t) + 0.6 * twoPi(1568, t) + 0.5 * twoPi(2093, t)) * 0.25 + wL * 0.08) * env * 0.85;
        R = ((twoPi(1048.5, t) + 0.7 * twoPi(1321, t) + 0.6 * twoPi(1565, t) + 0.5 * twoPi(2097, t)) * 0.25 + wR * 0.08) * env * 0.85;
        break;
      }
      case 'sfx_sub_drop_punch': {
        const env = Math.min(1, t / 0.006) * Math.exp(-t * 3.8);
        const f = 42 + 160 * Math.exp(-t * 18);
        st.phaseA += (2 * Math.PI * f) / safeRate;
        L = (Math.sin(st.phaseA) * 0.85 + wL * Math.exp(-t * 95) * 0.35) * env * 0.9;
        R = L;
        break;
      }
      case 'sfx_wood_knock_double': {
        const k1 = (0.7 * twoPi(680, t) + 0.3 * twoPi(1090, t)) * Math.exp(-t * 32);
        const t2 = t - 0.18;
        const k2 = t2 >= 0 ? (0.7 * twoPi(740, t2) + 0.3 * twoPi(1180, t2)) * Math.exp(-t2 * 28) : 0;
        L = (k1 + k2) * 0.85;
        R = L;
        break;
      }
      case 'sfx_rim_snap': {
        const env = Math.exp(-t * 28);
        L = (0.65 * twoPi(1820, t) + 0.35 * twoPi(420, t) + 0.35 * wL * Math.exp(-t * 45)) * env * 0.85;
        R = L;
        break;
      }
      case 'sfx_pop_bubble': {
        const f = 310 + 780 * Math.pow(progress, 0.7);
        st.phaseA += (2 * Math.PI * f) / safeRate;
        L = Math.sin(st.phaseA) * Math.sin(Math.PI * progress) * Math.exp(-t * 5) * 0.9;
        R = L;
        break;
      }
      case 'sfx_typewriter_ding': {
        const clack = t < 0.05 ? wL * Math.exp(-t * 90) * 0.55 : 0;
        const tBell = t - 0.08;
        const ding = tBell >= 0 ? bellPartialMix(tBell, 2349.3, [1, 2.02, 3.1], [0.62, 0.25, 0.12], [5.5, 7.5, 10]) : 0;
        L = (clack + ding) * 0.8;
        R = L;
        break;
      }
      case 'sfx_dramatic_boom': {
        const env = Math.min(1, t / 0.01) * Math.exp(-t * 2.5);
        const f = 45 + 115 * Math.exp(-t * 14);
        st.phaseA += (2 * Math.PI * f) / safeRate;
        st.lpL = st.lpL * 0.82 + wL * 0.18;
        st.lpR = st.lpR * 0.82 + wR * 0.18;
        L = (Math.sin(st.phaseA) * 0.7 + st.lpL * Math.exp(-t * 4.5) * 0.65) * env * 0.92;
        R = (Math.sin(st.phaseA) * 0.7 + st.lpR * Math.exp(-t * 4.5) * 0.65) * env * 0.92;
        break;
      }
      case 'sfx_finger_snap': {
        const env = Math.exp(-t * 34);
        st.hpL = 0.76 * (st.hpL + wL - st.prevRawL);
        st.prevRawL = wL;
        L = (0.6 * twoPi(2450, t) * Math.exp(-t * 48) + 0.45 * st.hpL * env) * 0.85;
        R = L;
        break;
      }
      case 'sfx_attention_stinger': {
        const fSub = 52 + 120 * Math.exp(-t * 20);
        st.phaseA += (2 * Math.PI * fSub) / safeRate;
        const sub = Math.sin(st.phaseA) * Math.exp(-t * 4.2) * 0.55;
        const bell = bellPartialMix(t, 1567.98, [1, 2, 2.98], [0.55, 0.25, 0.15], [3.2, 4.8, 7.0]);
        L = (sub + bell) * 0.8;
        R = (sub + bell * 0.98) * 0.8;
        break;
      }
      default: {
        const [eL, eR] = synthesizeExtendedSfxFrame(
          sfxId,
          t,
          progress,
          durationSec,
          safeRate,
          wL,
          wR,
          st
        );
        L = eL;
        R = eR;
        break;
      }
    }

    // Soft attack & release boundary ramp (6ms) for zero clicks
    const rampFrames = Math.min(Math.floor(totalFrames / 4), Math.round(safeRate * 0.006));
    let edgeGain = 1;
    if (i < rampFrames) {
      edgeGain = i / Math.max(1, rampFrames);
    } else if (i >= totalFrames - rampFrames) {
      edgeGain = (totalFrames - 1 - i) / Math.max(1, rampFrames);
    }

    ch0[i] = Math.max(-0.95, Math.min(0.95, L * edgeGain));
    ch1[i] = Math.max(-0.95, Math.min(0.95, R * edgeGain));
  }

  return { ch0, ch1, durationSec };
}

export function generateSfxWaveformPeaks(sfxId: StudioSfxId, barCount = 32): number[] {
  const { ch0 } = generateSfxSamples(sfxId, 16000);
  const count = Math.max(8, barCount);
  const bucketSize = Math.max(1, Math.floor(ch0.length / count));
  const peaks: number[] = [];
  let globalMax = 0.001;
  for (let b = 0; b < count; b++) {
    const start = b * bucketSize;
    const end = b === count - 1 ? ch0.length : Math.min(ch0.length, start + bucketSize);
    let maxVal = 0;
    for (let i = start; i < end; i++) {
      const v = Math.abs(ch0[i]);
      if (v > maxVal) maxVal = v;
    }
    if (maxVal > globalMax) globalMax = maxVal;
    peaks.push(maxVal);
  }
  return peaks.map((p) => Number(Math.max(0.08, Math.min(1, p / globalMax)).toFixed(3)));
}

export function createSfxAudioBuffer(ctx: BaseAudioContext, sfxId: StudioSfxId): AudioBuffer {
  const { ch0, ch1 } = generateSfxSamples(sfxId, ctx.sampleRate);
  const buf = ctx.createBuffer(2, ch0.length, ctx.sampleRate);
  buf.getChannelData(0).set(ch0);
  buf.getChannelData(1).set(ch1);
  return buf;
}

let activePreviewSource: AudioBufferSourceNode | null = null;
let activePreviewCtx: AudioContext | null = null;
let activePreviewTimer: ReturnType<typeof setTimeout> | null = null;

export function stopPreviewSfxSound(): void {
  if (activePreviewTimer) {
    clearTimeout(activePreviewTimer);
    activePreviewTimer = null;
  }
  if (activePreviewSource) {
    try {
      activePreviewSource.stop();
    } catch {}
    try {
      activePreviewSource.disconnect();
    } catch {}
    activePreviewSource = null;
  }
}

export async function previewSfxSound(
  sfxId: StudioSfxId,
  existingCtx?: AudioContext | null,
  onEnded?: () => void
): Promise<void> {
  stopPreviewSfxSound();
  if (typeof window === 'undefined') return;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return;

  const ctx =
    existingCtx && existingCtx.state !== 'closed'
      ? existingCtx
      : activePreviewCtx && activePreviewCtx.state !== 'closed'
      ? activePreviewCtx
      : (activePreviewCtx = new AudioContextCtor());

  if (ctx.state === 'suspended') {
    await ctx.resume().catch(() => {});
  }

  const buf = createSfxAudioBuffer(ctx, sfxId);
  const gain = ctx.createGain();
  gain.gain.value = 0.72;
  gain.connect(ctx.destination);

  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(gain);
  activePreviewSource = src;

  src.onended = () => {
    if (activePreviewSource === src) {
      activePreviewSource = null;
    }
    try {
      gain.disconnect();
    } catch {}
    onEnded?.();
  };
  src.start();

  activePreviewTimer = setTimeout(() => {
    if (activePreviewSource === src) {
      stopPreviewSfxSound();
      onEnded?.();
    }
  }, Math.ceil((buf.duration + 0.15) * 1000));
}
