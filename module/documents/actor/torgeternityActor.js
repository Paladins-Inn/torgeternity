/**
 *
 */
export default class TorgeternityActor extends Actor {
  /**
   * @inheritdoc
   */
  async prepareBaseData() {
    // Here Effects are not yet applied
    // Set armor and shield toggle states
    if (this.type === 'stormknight') {
      for (const item of this.itemTypes.armor) {
        item.system.equippedClass = item.system.equipped ? 'item-equipped' : 'item-unequipped';
      }
      for (const item of this.itemTypes.shield) {
        item.system.equippedClass = item.system.equipped ? 'item-equipped' : 'item-unequipped';
      }
    }
    if (['threat', 'stormknight'].includes(this.type)) {
      // initialize the worn armor bonus
      this.system.other.armor = this.wornArmor?.system?.bonus ?? 0;
      this.system.fatigue = 2 + (this.wornArmor?.system?.fatigue ?? 0);
      this.system.maxDex = this.wornArmor?.system?.maxDex ?? 100;
      this.system.minStr = this.wornArmor?.system?.minStrength ?? 0;
      this.system.minStrBis = this.wornShield?.system?.minStrength ?? 0;
      if (game.user.hasRole(4)) {
        setTimeout(() => {
          this.createMalusArmor();
        }, 1500);
      }
    }
  }

  /**
   * @inheritdoc
   */
  prepareDerivedData() {
    // Here Effects are applied, whatever follow cannot be directly affected by Effects

    // Skillsets
    if (['threat', 'stormknight'].includes(this.type)) {
      // Set base unarmedDamage from interaction
      const skills = this.system.skills;
      const attributes = this.system.attributes;

      const unarmedDamageMod = this.system.unarmedDamageMod || 0;
      this.system.unarmedDamage = attributes.strength + unarmedDamageMod;

      // Set Defensive Values based on modified attributes
      const dodgeDefenseMod = this.system.dodgeDefenseMod || 0;
      const dodgeDefenseSkill = skills.dodge.value || attributes.dexterity;
      this.system.dodgeDefense = dodgeDefenseSkill + dodgeDefenseMod;

      // compter ici les armes de melee equippees
      const meleeUsed = this.items
        .filter((i) => i.type === 'meleeweapon')
        .filter((i) => i?.system?.equipped).length;
      // Ajoute 2 en def si 2 armes de melee equipées
      const meleeWeaponsDefenseMod = this.system.meleeWeaponsDefenseMod || 0;
      const meleeWeaponsDefenseSkill = skills.meleeWeapons.value || attributes.dexterity;
      this.system.meleeWeaponsDefense =
        meleeWeaponsDefenseSkill + meleeWeaponsDefenseMod + (meleeUsed >= 2 ? 2 : 0);

      const unarmedCombatDefenseMod = this.system.unarmedCombatDefenseMod || 0;
      const unarmedCombatDefenseSkill = skills.unarmedCombat.value || attributes.dexterity;
      this.system.unarmedCombatDefense = unarmedCombatDefenseSkill + unarmedCombatDefenseMod;

      const intimidationDefenseMod = this.system.intimidationDefenseMod || 0;
      const intimidationDefenseSkill = skills.intimidation.value || attributes.spirit;
      this.system.intimidationDefense = intimidationDefenseSkill + intimidationDefenseMod;

      const maneuverDefenseMod = this.system.maneuverDefenseMod || 0;
      const maneuverDefenseSkill = skills.maneuver.value || attributes.dexterity;
      this.system.maneuverDefense = maneuverDefenseSkill + maneuverDefenseMod;

      const tauntDefenseMod = this.system.tauntDefenseMod || 0;
      const tauntDefenseSkill = skills.taunt.value || attributes.charisma;
      this.system.tauntDefense = tauntDefenseSkill + tauntDefenseMod;

      const trickDefenseMod = this.system.trickDefenseMod || 0;
      const trickDefenseSkill = skills.trick.value || attributes.mind;
      this.system.trickDefense = trickDefenseSkill + trickDefenseMod;
    }
    // Apply the moveMod effect for SKs & threats
    if (this.type === 'stormknight' || this.type === 'threat') {
      const listChanges = [];
      let computeMove = this.system.other.move;
      this.appliedEffects.forEach((ef) =>
        ef.changes.forEach((k) => {
          if (k.key === 'system.other.move') listChanges.push(k);
        })
      );
      // Modify +/-
      listChanges
        .filter((ef) => ef.mode === 2)
        .forEach((ef) => {
          computeMove += parseInt(ef.value);
        });
      // Modify x
      listChanges
        .filter((ef) => ef.mode === 1)
        .forEach((ef) => {
          computeMove = computeMove * parseInt(ef.value);
        });
      // Modify minimum
      listChanges
        .filter((ef) => ef.mode === 4)
        .forEach((ef) => {
          computeMove = Math.max(computeMove, parseInt(ef.value));
        });
      // Modify maximum
      listChanges
        .filter((ef) => ef.mode === 3)
        .forEach((ef) => {
          computeMove = Math.min(computeMove, parseInt(ef.value));
        });
      // Modify Fixed
      listChanges
        .filter((ef) => ef.mode === 5)
        .forEach((ef) => {
          computeMove = parseInt(ef.value);
        });
      this.system.other.move = computeMove;
      //
      // Apply the runMod effect
      const listRun = [];
      let computeRun = this.system.other.run;
      this.appliedEffects.forEach((ef) =>
        ef.changes.forEach((k) => {
          if (k.key === 'system.other.runMod') listRun.push(k);
        })
      );
      // Modify +/-
      listRun
        .filter((ef) => ef.mode === 2)
        .forEach((ef) => {
          computeRun += parseInt(ef.value);
        });
      // Modify x
      listRun
        .filter((ef) => ef.mode === 1)
        .forEach((ef) => {
          computeRun = computeRun * parseInt(ef.value);
        });
      // Modify minimum
      listRun
        .filter((ef) => ef.mode === 4)
        .forEach((ef) => {
          computeRun = Math.max(computeRun, parseInt(ef.value));
        });
      // Modify maximum
      listRun
        .filter((ef) => ef.mode === 3)
        .forEach((ef) => {
          computeRun = Math.min(computeRun, parseInt(ef.value));
        });
      // Modify Fixed
      listRun
        .filter((ef) => ef.mode === 5)
        .forEach((ef) => {
          computeRun = parseInt(ef.value);
        });
      this.system.other.run = computeRun;
      //
    } else if (this.type === 'vehicle') {
    }
  }

  /**
   *
   */
  applyActiveEffects() {
    super.applyActiveEffects();

    const effects = this.effects;

    if (
      effects.contents.find(
        (ef) => ef.name === game.i18n.localize(`torgeternity.statusEffects.veryStymied`)
      )
    ) {
      this.system.stymiedModifier = -4;
    } else if (
      effects.contents.find(
        (ef) => ef.name === game.i18n.localize(`torgeternity.statusEffects.stymied`)
      )
    ) {
      this.system.stymiedModifier = -2;
    } else this.system.stymiedModifier = 0;

    if (
      effects.contents.find(
        (ef) => ef.name === game.i18n.localize(`torgeternity.statusEffects.veryVulnerable`)
      )
    ) {
      this.system.vulnerableModifier = 4;
    } else if (
      effects.contents.find(
        (ef) => ef.name === game.i18n.localize(`torgeternity.statusEffects.vulnerable`)
      )
    ) {
      this.system.vulnerableModifier = 2;
    } else this.system.vulnerableModifier = 0;

    if (
      effects.contents.find(
        (ef) => ef.name === game.i18n.localize(`torgeternity.statusEffects.pitchBlack`)
      )
    ) {
      this.system.darknessModifier = -6;
    } else if (
      effects.contents.find(
        (ef) => ef.name === game.i18n.localize(`torgeternity.statusEffects.dark`)
      )
    ) {
      this.system.darknessModifier = -4;
    } else if (
      effects.contents.find(
        (ef) => ef.name === game.i18n.localize(`torgeternity.statusEffects.dim`)
      )
    ) {
      this.system.darknessModifier = -2;
    } else this.system.darknessModifier = 0;
  }

  /**
   * simple getter for the equipped armor item
   *
   * @returns {Item|null}
   */
  get wornArmor() {
    return this.itemTypes.armor.find((a) => a.system.equipped) ?? null;
  }
  get wornShield() {
    return this.itemTypes.shield.find((a) => a.system.equipped) ?? null;
  }
  /**
   * @returns {object} the Hand of the actor
   */
  getDefaultHand() {
    const setting = game.settings.get('torgeternity', 'deckSetting');
    const handId =
      setting.stormknights[this.id] ??
      game.cards.find((c) => c.data.flags?.torgeternity?.defaultHand === this.id)?.id;
    if (handId) {
      return game.cards.get(handId);
    } else {
      console.error(`no default hand for actor : ${this.name}`);
      return false;
    }
  }

  /**
   *
   */
  async createDefaultHand() {
    // creating a card hand then render it
    const cardData = {
      name: this.name,
      type: 'hand',
      ownership: this.getHandOwnership(),
      flags: { torgeternity: { defaultHand: this.id } },
    };
    const characterHand = await Cards.create(cardData);

    // getting ids of actor and card hand
    const actorId = this.id;
    const handId = characterHand.id;

    // storing ids in game.settings
    // deprecated, use the flag on the hand itself instead
    // this can be removed in a future version
    // reason: can be broken by race condition
    const settingData = game.settings.get('torgeternity', 'deckSetting');
    settingData.stormknights[actorId] = handId;
    await game.settings.set('torgeternity', 'deckSetting', settingData);

    // return the hand
    return characterHand;
  }

  /**
   * @returns {object} permission update object for use with the corresponding hand - which has the same owners as the SK, the default as observer, and deletes other permissions
   */
  getHandOwnership() {
    const handOwnership = duplicate(this.ownership);
    for (const key of Object.keys(handOwnership)) {
      // remove any permissions that are not owner
      if (handOwnership[key] < CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER) {
        delete handOwnership[key];
      }
      // set default permission to observer
      handOwnership.default = CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER;
    }
    return handOwnership;
  }

  async createMalusArmor() {
    // Start Armor / debut gestion armure
    const currentStr =
      this?.overrides?.system?.attributes?.strength ?? this.system.attributes.strength;
    const armorMalus = {
      name: 'MalusArmor',
      icon: 'icons/equipment/shield/heater-crystal-blue.webp',
      // origin: this?.wornArmor?.uuid,
      changes: [],
      disabled: false,
      description: 'Armor and/or Shield encumbrance',
    };
    if (this.system.maxDex !== 100) {
      armorMalus.changes.push({
        key: 'system.attributes.dexterity',
        value: this.system.maxDex.toString(),
        priority: 1,
        mode: 3,
      });
    }
    const dexReduction =
      Math.min(currentStr - this.system.minStr, 0) +
      Math.min(currentStr - this.system.minStrBis, 0);
    if (dexReduction < 0) {
      armorMalus.changes.push({
        key: 'system.attributes.dexterity',
        value: dexReduction.toString(),
        priority: 20,
        mode: 2,
      });
    }

    const currentMalus = await this.effects.find((ef) => ef.name === 'MalusArmor');

    if (currentMalus && armorMalus.changes.length) {
      const activeLimit = await currentMalus.changes.find((c) => c.mode === 3)?.value;
      const wantedLimit = await armorMalus.changes.find((c) => c.mode === 3)?.value;
      const activeDebuff = await currentMalus.changes.find((c) => c.mode === 2)?.value;
      const wantedDebuff = await armorMalus.changes.find((c) => c.mode === 2)?.value;

      if (!(activeLimit === wantedLimit && activeDebuff === wantedDebuff)) {
        try {
          await currentMalus.delete();
        } catch (e) {}
      }
    } else if (currentMalus && !armorMalus.changes.length) {
      try {
        await currentMalus.delete();
      } catch (e) {}
    } else if (!currentMalus && armorMalus.changes.length) {
      try {
        await fromUuidSync(this.uuid).createEmbeddedDocuments('ActiveEffect', [armorMalus]);
      } catch (e) {}
    }

    // End for Armor / fin gestion armure
  }
}
