function main(c) {
    try {
        let player = c.getPlayer();
        let pos = player.getPosition();
        let entityData = player.getEntityData();
        let owner = c.getServer().getPlayer(entityData.getString("targetOwner"));
        
        if (!player) {
            c.send("Ошибка: игрок не найден!");
            return;
        }
        
        if (!owner) {
            player.send("§cХозяин не найден!");
            player.closeUI();
            return;
        }
        
        let playerData = {};
        try {
            if (player.getStates().has("playerData")) {
                playerData = JSON.parse(player.getStates().getString("playerData"));
            }
        } catch(e) {
            playerData = { role: "" };
        }
        
        let mainItem = player.getMainItem();
        let hasItem = mainItem && mainItem.getItem().getId() != "minecraft:air";
        let isMonster = playerData.role == "monster";
        
        let ui = mappet.createUI(c, "handler_give").background().closable(true);
        ui.label("Нажмите, чтобы закрыть...").color(0x505050).rx(0.5, 0).ry(0.5, 100).wh(100, 8).anchor(0.5).labelAnchor(0.5);
        ui.click().id("clickExit").rxy(0.5, 0.5).rwh(1, 1).anchor(0.5);
        
        let lt = ui.layout();
        lt.current.id("mainMenu").rxy(0.5, 0.5).wh(160, 150).anchor(0.5).visible(true);
        
        let back = lt.graphics().rxy(0, 0).rwh(1, 1);
        back.rect(0, 0, 1, 1, 0xff191919).rw(1).rh(1, 18);
        back.rect(0, 0, 1, 1, 0xff252525).xy(0, 0).rw(1).h(-18);
        
        lt.label("§6Передать предмет").rx(0.5, 0).ry(0.5, -118).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
        lt.label("§7Хозяин: §f" + owner.getName()).rx(0.5, 0).ry(0.5, -50).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
        
        let itemName = hasItem ? mainItem.getDisplayName() || mainItem.getItem().getId() : "нет предмета";
        let btnGive = lt.button(hasItem ? "§aПередать: §f" + itemName : "§cНет предмета в руке").id("giveItem");
        btnGive.rx(0.5, 0).ry(0.5, -35).wh(140, 22).anchor(0.5, 0.5).background(hasItem ? 0x2d6b2d : 0x6b2d2d).enabled(hasItem);
        
        if (isMonster) {
            let btnSteal = lt.button("§cОбократь").id("stealButton");
            btnSteal.rx(0.5, 0).ry(0.5, -5).wh(140, 22).anchor(0.5, 0.5).background(0x6b2d2d);
        } else {
            let btnLock = lt.button("§8🔒 Обократь").id("lockButton");
            btnLock.rx(0.5, 0).ry(0.5, -5).wh(140, 22).anchor(0.5, 0.5).background(0x3d3d3d).enabled(false);
        }
        
        let btnClose = lt.button("§cЗакрыть").id("closeMenu");
        btnClose.rx(0.5, 0).ry(0.5, 25).wh(140, 22).anchor(0.5, 0.5).background(0x6b2d2d);
        
        entityData.setString("inUI", "giveItem");
        player.openUI(ui);
        player.playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1.0, 1.5);
    } catch(e) {
        c.send("Ошибка в ui_giveItem main: " + e);
    }
}

function handler_give(c) {
    try {
        let player = c.getPlayer();
        if (!player) {
            c.send("Ошибка: игрок не найден в handler_give!");
            return;
        }
        
        let entityData = player.getEntityData();
        let pos = player.getPosition();
        let uiContext = player.getUIContext();
        let last = uiContext.getLast();
        let ownerName = entityData.getString("targetOwner");
        let owner = ownerName ? c.getServer().getPlayer(ownerName) : null;
        
        let playerData = {};
        try {
            if (player.getStates().has("playerData")) {
                playerData = JSON.parse(player.getStates().getString("playerData"));
            }
        } catch(e) {
            playerData = { role: "" };
        }
        
        if (uiContext.isClosed()) {
            entityData.remove("inUI");
            entityData.remove("targetOwner");
            return;
        }
        
        if (last == "clickExit" || last == "closeMenu") {
            player.closeUI();
            player.playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 1.2);
            return;
        }
        
        if (last == "giveItem") {
            if (!owner) {
                player.send("§cХозяин не найден!");
                player.closeUI();
                return;
            }
            
            let mainItem = player.getMainItem();
            if (!mainItem || mainItem.getItem().getId() == "minecraft:air") {
                player.send("§cВ руке ничего нет!");
                player.closeUI();
                return;
            }
            
            let itemName = mainItem.getDisplayName() || mainItem.getItem().getId();
            let itemCount = mainItem.getCount();
            
            let itemToGive = mainItem.copy();
            
            player.setMainItem(mappet.createItem("minecraft:air"));
            owner.giveItem(itemToGive);
            
            player.send("§aВы передали §f" + itemName + " §aхозяину!");
            owner.send("§a" + player.getName() + " §fпередал вам §a" + itemName + " §7x" + itemCount);
            
            player.playSound("mp.sounds:trs.items.item_throw", pos.x, pos.y, pos.z, 0.5, 1.5);
            owner.playSound("mp.sounds:trs.items.item_throw", pos.x, pos.y, pos.z, 0.5, 1.5);
            player.closeUI();
            return;
        }
        
        if (last == "stealButton") {
            if (!owner) {
                player.send("§cХозяин не найден!");
                player.closeUI();
                return;
            }
            
            if (playerData.role != "monster") {
                player.send("§cТолько нечисть может обкрадывать!");
                player.closeUI();
                return;
            }
            
            startRandomSteal(c, player, owner);
            return;
        }
    } catch(e) {
        c.send("Ошибка в handler_give: " + e);
    }
}

function main(c) {
    try {
        let player = c.getPlayer();
        let pos = player.getPosition();
        let entityData = player.getEntityData();
        let owner = c.getServer().getPlayer(entityData.getString("targetOwner"));
        
        if (!player) {
            c.send("Ошибка: игрок не найден!");
            return;
        }
        
        if (!owner) {
            player.send("§cХозяин не найден!");
            player.closeUI();
            return;
        }
        
        let playerData = {};
        try {
            if (player.getStates().has("playerData")) {
                playerData = JSON.parse(player.getStates().getString("playerData"));
            }
        } catch(e) {
            playerData = { role: "" };
        }
        
        let mainItem = player.getMainItem();
        let hasItem = mainItem && mainItem.getItem().getId() != "minecraft:air";
        let isMonster = playerData.role == "monster";
        
        let ui = mappet.createUI(c, "handler_give").background().closable(true);
        ui.label("Нажмите, чтобы закрыть...").color(0x505050).rx(0.5, 0).ry(0.5, 100).wh(100, 8).anchor(0.5).labelAnchor(0.5);
        ui.click().id("clickExit").rxy(0.5, 0.5).rwh(1, 1).anchor(0.5);
        
        let lt = ui.layout();
        lt.current.id("mainMenu").rxy(0.5, 0.5).wh(160, 150).anchor(0.5).visible(true);
        
        let back = lt.graphics().rxy(0, 0).rwh(1, 1);
        back.rect(0, 0, 1, 1, 0xff191919).rw(1).rh(1, 18);
        back.rect(0, 0, 1, 1, 0xff252525).xy(0, 0).rw(1).h(-18);
        
        lt.label("§6Передать предмет").rx(0.5, 0).ry(0.5, -118).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
        lt.label("§7Хозяин: §f" + owner.getName()).rx(0.5, 0).ry(0.5, -50).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
        
        let itemName = hasItem ? mainItem.getDisplayName() || mainItem.getItem().getId() : "нет предмета";
        let btnGive = lt.button(hasItem ? "§aПередать: §f" + itemName : "§cНет предмета в руке").id("giveItem");
        btnGive.rx(0.5, 0).ry(0.5, -35).wh(140, 22).anchor(0.5, 0.5).background(hasItem ? 0x2d6b2d : 0x6b2d2d).enabled(hasItem);
        
        if (isMonster) {
            let btnSteal = lt.button("§cОбократь").id("stealButton");
            btnSteal.rx(0.5, 0).ry(0.5, -5).wh(140, 22).anchor(0.5, 0.5).background(0x6b2d2d);
        } else {
            let btnLock = lt.button("§8🔒 Обократь").id("lockButton");
            btnLock.rx(0.5, 0).ry(0.5, -5).wh(140, 22).anchor(0.5, 0.5).background(0x3d3d3d).enabled(false);
        }
        
        let btnClose = lt.button("§cЗакрыть").id("closeMenu");
        btnClose.rx(0.5, 0).ry(0.5, 25).wh(140, 22).anchor(0.5, 0.5).background(0x6b2d2d);
        
        entityData.setString("inUI", "giveItem");
        player.openUI(ui);
        player.playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1.0, 1.5);
    } catch(e) {
        c.send("Ошибка в ui_giveItem main: " + e);
    }
}

function handler_give(c) {
    try {
        let player = c.getPlayer();
        if (!player) {
            c.send("Ошибка: игрок не найден в handler_give!");
            return;
        }
        
        let entityData = player.getEntityData();
        let pos = player.getPosition();
        let uiContext = player.getUIContext();
        let last = uiContext.getLast();
        let ownerName = entityData.getString("targetOwner");
        let owner = ownerName ? c.getServer().getPlayer(ownerName) : null;
        
        let playerData = {};
        try {
            if (player.getStates().has("playerData")) {
                playerData = JSON.parse(player.getStates().getString("playerData"));
            }
        } catch(e) {
            playerData = { role: "" };
        }
        
        if (uiContext.isClosed()) {
            entityData.remove("inUI");
            entityData.remove("targetOwner");
            return;
        }
        
        if (last == "clickExit" || last == "closeMenu") {
            player.closeUI();
            player.playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 1.2);
            return;
        }
        
        if (last == "giveItem") {
            if (!owner) {
                player.send("§cХозяин не найден!");
                player.closeUI();
                return;
            }
            
            let mainItem = player.getMainItem();
            if (!mainItem || mainItem.getItem().getId() == "minecraft:air") {
                player.send("§cВ руке ничего нет!");
                player.closeUI();
                return;
            }
            
            let itemName = mainItem.getDisplayName() || mainItem.getItem().getId();
            let itemCount = mainItem.getCount();
            
            let itemToGive = mainItem.copy();
            
            player.setMainItem(mappet.createItem("minecraft:air"));
            owner.giveItem(itemToGive);
            
            player.send("§aВы передали §f" + itemName + " §aхозяину!");
            owner.send("§a" + player.getName() + " §fпередал вам §a" + itemName + " §7x" + itemCount);
            
            player.playSound("mp.sounds:trs.items.item_throw", pos.x, pos.y, pos.z, 0.5, 1.5);
            owner.playSound("mp.sounds:trs.items.item_throw", pos.x, pos.y, pos.z, 0.5, 1.5);
            player.closeUI();
            return;
        }
        
        if (last == "stealButton") {
            if (!owner) {
                player.send("§cХозяин не найден!");
                player.closeUI();
                return;
            }
            
            if (playerData.role != "monster") {
                player.send("§cТолько нечисть может обкрадывать!");
                player.closeUI();
                return;
            }
            
            startRandomSteal(c, player, owner);
            return;
        }
    } catch(e) {
        c.send("Ошибка в handler_give: " + e);
    }
}

function main(c) {
    try {
        let player = c.getPlayer();
        let pos = player.getPosition();
        let entityData = player.getEntityData();
        let owner = c.getServer().getPlayer(entityData.getString("targetOwner"));
        
        if (!player) {
            c.send("Ошибка: игрок не найден!");
            return;
        }
        
        if (!owner) {
            player.send("§cХозяин не найден!");
            player.closeUI();
            return;
        }
        
        let playerData = {};
        try {
            if (player.getStates().has("playerData")) {
                playerData = JSON.parse(player.getStates().getString("playerData"));
            }
        } catch(e) {
            playerData = { role: "" };
        }
        
        let mainItem = player.getMainItem();
        let hasItem = mainItem && mainItem.getItem().getId() != "minecraft:air";
        let isMonster = playerData.role == "monster";
        
        let ui = mappet.createUI(c, "handler_give").background().closable(true);
        ui.click().id("clickExit").rxy(0.5, 0.5).rwh(1, 1).anchor(0.5);
        
        let lt = ui.layout();
        lt.current.id("mainMenu").rxy(0.5, 0.5).wh(160, 150).anchor(0.5).visible(true);
        
        let back = lt.graphics().rxy(0, 0).rwh(1, 1);
        back.rect(0, 0, 1, 1, 0xff191919).rw(1).rh(1, 18);
        back.rect(0, 0, 1, 1, 0xff252525).xy(0, 0).rw(1).h(-18);
        
        lt.label("§6Передать предмет").rx(0.5, 0).ry(0.5, -118).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
        lt.label("§7Хозяин: §f" + owner.getName()).rx(0.5, 0).ry(0.5, -50).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
        
        let itemName = hasItem ? mainItem.getDisplayName() || mainItem.getItem().getId() : "нет предмета";
        let btnGive = lt.button(hasItem ? "§aПередать: §f" + itemName : "§cНет предмета в руке").id("giveItem");
        btnGive.rx(0.5, 0).ry(0.5, -35).wh(140, 22).anchor(0.5, 0.5).background(hasItem ? 0x2d6b2d : 0x6b2d2d).enabled(hasItem);
        
        if (isMonster) {
            let btnSteal = lt.button("§cОбократь").id("stealButton");
            btnSteal.rx(0.5, 0).ry(0.5, -5).wh(140, 22).anchor(0.5, 0.5).background(0x6b2d2d);
        } else {
            let btnLock = lt.button("§8🔒 Обократь").id("lockButton");
            btnLock.rx(0.5, 0).ry(0.5, -5).wh(140, 22).anchor(0.5, 0.5).background(0x3d3d3d).enabled(false);
        }
        
        let btnClose = lt.button("§cЗакрыть").id("closeMenu");
        btnClose.rx(0.5, 0).ry(0.5, 25).wh(140, 22).anchor(0.5, 0.5).background(0x6b2d2d);
        
        entityData.setString("inUI", "giveItem");
        player.openUI(ui);
        player.playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1.0, 1.5);
    } catch(e) {
        c.send("Ошибка в ui_giveItem main: " + e);
    }
}

function handler_give(c) {
    try {
        let player = c.getPlayer();
        if (!player) {
            c.send("Ошибка: игрок не найден в handler_give!");
            return;
        }
        
        let entityData = player.getEntityData();
        let pos = player.getPosition();
        let uiContext = player.getUIContext();
        let last = uiContext.getLast();
        let ownerName = entityData.getString("targetOwner");
        let owner = ownerName ? c.getServer().getPlayer(ownerName) : null;
        
        let playerData = {};
        try {
            if (player.getStates().has("playerData")) {
                playerData = JSON.parse(player.getStates().getString("playerData"));
            }
        } catch(e) {
            playerData = { role: "" };
        }
        
        if (uiContext.isClosed()) {
            entityData.remove("inUI");
            entityData.remove("targetOwner");
            return;
        }
        
        if (last == "clickExit" || last == "closeMenu") {
            player.closeUI();
            player.playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 1.2);
            return;
        }
        
        if (last == "giveItem") {
            if (!owner) {
                player.send("§cХозяин не найден!");
                player.closeUI();
                return;
            }
            
            let mainItem = player.getMainItem();
            if (!mainItem || mainItem.getItem().getId() == "minecraft:air") {
                player.send("§cВ руке ничего нет!");
                player.closeUI();
                return;
            }
            
            let itemName = mainItem.getDisplayName() || mainItem.getItem().getId();
            let itemCount = mainItem.getCount();
            
            let itemToGive = mainItem.copy();
            
            player.setMainItem(mappet.createItem("minecraft:air"));
            owner.giveItem(itemToGive);
            
            player.send("§aВы передали §f" + itemName + " §aхозяину!");
            owner.send("§a" + player.getName() + " §fпередал вам §a" + itemName + " §7x" + itemCount);
            
            player.playSound("mp.sounds:trs.items.item_throw", pos.x, pos.y, pos.z, 0.5, 1.5);
            owner.playSound("mp.sounds:trs.items.item_throw", pos.x, pos.y, pos.z, 0.5, 1.5);
            player.closeUI();
            return;
        }
        
        if (last == "stealButton") {
            if (!owner) {
                player.send("§cХозяин не найден!");
                player.closeUI();
                return;
            }
            
            if (playerData.role != "monster") {
                player.send("§cТолько нечисть может обкрадывать!");
                player.closeUI();
                return;
            }
            
            startRandomSteal(c, player, owner);
            return;
        }
    } catch(e) {
        c.send("Ошибка в handler_give: " + e);
    }
}

function main(c) {
    try {
        let player = c.getPlayer();
        let pos = player.getPosition();
        let entityData = player.getEntityData();
        let owner = c.getServer().getPlayer(entityData.getString("targetOwner"));
        
        if (!player) {
            c.send("Ошибка: игрок не найден!");
            return;
        }
        
        if (!owner) {
            player.send("§cХозяин не найден!");
            player.closeUI();
            return;
        }
        
        let playerData = {};
        try {
            if (player.getStates().has("playerData")) {
                playerData = JSON.parse(player.getStates().getString("playerData"));
            }
        } catch(e) {
            playerData = { role: "" };
        }
        
        let mainItem = player.getMainItem();
        let hasItem = mainItem && mainItem.getItem().getId() != "minecraft:air";
        let isMonster = playerData.role == "monster";
        
        let ui = mappet.createUI(c, "handler_give").background().closable(true);
        ui.click().id("clickExit").rxy(0.5, 0.5).rwh(1, 1).anchor(0.5);
        
        let lt = ui.layout();
        lt.current.id("mainMenu").rxy(0.5, 0.5).wh(160, 100).anchor(0.5).visible(true);
        
        let back = lt.graphics().rxy(0, 0).rwh(1, 1);
        back.rect(0, 0, 1, 1, 0xff191919).rw(1).rh(1, 18);
        back.rect(0, 0, 1, 1, 0xff252525).xy(0, 0).rw(1).h(-18);
        
        lt.label("§6Передать предмет").rx(0.5, 0).ry(0.5, -59).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
        lt.label("§7Хозяин: §f" + owner.getName()).rx(0.5, 0).ry(0.5, -35).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
        
        let itemName = hasItem ? mainItem.getDisplayName() || mainItem.getItem().getId() : "нет предмета";
        let btnGive = lt.button(hasItem ? "§aПередать: §f" + itemName : "§cНет предмета в руке").id("giveItem");
        btnGive.rx(0.5, 0).ry(0.5, -10).wh(140, 22).anchor(0.5, 0.5).background(hasItem ? 0x2d6b2d : 0x6b2d2d).enabled(hasItem);
        
        if (isMonster) {
            let btnSteal = lt.button("§cОбократь").id("stealButton");
            btnSteal.rx(0.5, 0).ry(0.5, 20).wh(140, 22).anchor(0.5, 0.5).background(0x6b2d2d);
        } else {
            let btnLock = lt.button("§8🔒Обократь").id("lockButton");
            btnLock.rx(0.5, 0).ry(0.5, 20).wh(140, 22).anchor(0.5, 0.5).background(0x3d3d3d).enabled(false);
        }
        
        let btnClose = lt.button("§cЗакрыть").id("closeMenu");
        btnClose.rx(0.5, 0).ry(0.5, 50).wh(140, 22).anchor(0.5, 0.5).background(0x6b2d2d);
        
        entityData.setString("inUI", "giveItem");
        player.openUI(ui);
        player.playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1.0, 1.5);
    } catch(e) {
        c.send("Ошибка в ui_giveItem main: " + e);
    }
}

function handler_give(c) {
    try {
        let player = c.getPlayer();
        if (!player) {
            c.send("Ошибка: игрок не найден в handler_give!");
            return;
        }
        
        let entityData = player.getEntityData();
        let pos = player.getPosition();
        let uiContext = player.getUIContext();
        let last = uiContext.getLast();
        let ownerName = entityData.getString("targetOwner");
        let owner = ownerName ? c.getServer().getPlayer(ownerName) : null;
        
        let playerData = {};
        try {
            if (player.getStates().has("playerData")) {
                playerData = JSON.parse(player.getStates().getString("playerData"));
            }
        } catch(e) {
            playerData = { role: "" };
        }
        
        if (uiContext.isClosed()) {
            entityData.remove("inUI");
            entityData.remove("targetOwner");
            return;
        }
        
        if (last == "clickExit" || last == "closeMenu") {
            player.closeUI();
            player.playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 1.2);
            return;
        }
        
        if (last == "giveItem") {
            if (!owner) {
                player.send("§cХозяин не найден!");
                player.closeUI();
                return;
            }
            
            let mainItem = player.getMainItem();
            if (!mainItem || mainItem.getItem().getId() == "minecraft:air") {
                player.send("§cВ руке ничего нет!");
                player.closeUI();
                return;
            }
            
            let itemName = mainItem.getDisplayName() || mainItem.getItem().getId();
            let itemCount = mainItem.getCount();
            
            let itemToGive = mainItem.copy();
            
            player.setMainItem(mappet.createItem("minecraft:air"));
            owner.giveItem(itemToGive);
            
            player.send("§aВы передали §f" + itemName + " §aхозяину!");
            owner.send("§a" + player.getName() + " §fпередал вам §a" + itemName + " §7x" + itemCount);
            
            player.playSound("mp.sounds:trs.items.item_throw", pos.x, pos.y, pos.z, 0.5, 1.5);
            owner.playSound("mp.sounds:trs.items.item_throw", pos.x, pos.y, pos.z, 0.5, 1.5);
            player.closeUI();
            return;
        }
        
        if (last == "stealButton") {
            if (!owner) {
                player.send("§cХозяин не найден!");
                player.closeUI();
                return;
            }
            
            if (playerData.role != "monster") {
                player.send("§cТолько нечисть может обкрадывать!");
                player.closeUI();
                return;
            }
            
            startRandomSteal(c, player, owner);
            return;
        }
    } catch(e) {
        c.send("Ошибка в handler_give: " + e);
    }
}

// ===== ФУНКЦИЯ ДЛЯ HUD ЧЕРЕЗ textInfo =====
function showStealHUD(player, text) {
    try {
        // Очищаем от цветовых кодов
        let cleanText = text.replace(/§[0-9a-fk-or]/g, "");
        
        player.setupHUD("textInfo");
        player.changeHUDMorph("textInfo", 0, mappet.createMorph(
            '{List:[{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:21,Duration:0},Skin:"b.a:empty/skins/texture.png",BodyParts:[{S:[1.0f,0.0f,1.0f],Limb:"cube",Morph:{Background:1426063360,Label:"' + cleanText + '",Name:"label",ForcedSettings:0b}}],Name:"blockbuster.empty",ForcedSettings:1b},Duration:0.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:21,Animates:1b,Duration:3},Skin:"b.a:empty/skins/texture.png",BodyParts:[{Limb:"cube",Morph:{Background:1426063360,Label:"' + cleanText + '",Name:"label",ForcedSettings:0b}}],Name:"blockbuster.empty",ForcedSettings:1b},Duration:50.0f,EndPoint:0b},{Random:0.0f,SetDuration:0b,Morph:{Animation:{Interp:21,Animates:1b,Duration:3},Skin:"b.a:empty/skins/texture.png",BodyParts:[{S:[1.0f,0.0f,1.0f],Limb:"cube",Morph:{Background:1426063360,Label:"' + cleanText + '",Name:"label",ForcedSettings:0b}}],Name:"blockbuster.empty",ForcedSettings:1b},Duration:3.0f,EndPoint:0b}],Name:"sequencer",ForcedSettings:0b,Offset:[0.0f,0.0f,0.0f]}'
        ));
        
        // Автоматическое закрытие через 53 тика
        let checkId = Math.floor(Math.random() * 99999);
        player.getEntityData().setInt("textInfo", checkId);
        let server = mappet.getMappetServer(player.getWorld().getMinecraftWorld().func_73046_m());
        server.scheduleScript(53, function(ctx) {
            let p = ctx.getPlayer();
            if (p && p.getEntityData().getInt("textInfo") == checkId) {
                p.closeHUD("textInfo");
                p.getEntityData().remove("textInfo");
            }
        });
    } catch(e) {
        // Игнорируем ошибки
    }
}

function clearStealData(ed) {
    ed.remove("stealTimer");
    ed.remove("stealSlot");
    ed.remove("stealOwner");
    ed.remove("stealItemName");
    ed.remove("stealItemCount");
    ed.remove("stealItemId");
    ed.remove("stealing");
    ed.remove("stealOwnerX");
    ed.remove("stealOwnerY");
    ed.remove("stealOwnerZ");
    ed.remove("stealPlayerStartX");
    ed.remove("stealPlayerStartY");
    ed.remove("stealPlayerStartZ");
}

// ===== ОСНОВНАЯ ФУНКЦИЯ КРАЖИ =====
function startRandomSteal(c, player, owner) {
    try {
        if (!c || !player || !owner) {
            return;
        }
        
        let pos = player.getPosition();
        if (!pos) return;
        
        let entityData = player.getEntityData();
        if (!entityData) return;
        
        let stealableItems = [
            {id: "hnt:ammo", name: "Патроны"},
            {id: "hw25:rope", name: "Верёвка"},
            {id: "hnt:mineral3", name: "Камень изгнания"}
        ];
        
        let ownerItems = [];
        let ownerInventory = owner.getInventory();
        if (!ownerInventory) {
            showStealHUD(player, "У хозяина нет предметов для кражи!");
            player.closeUI();
            return;
        }
        
        for (let i = 0; i < ownerInventory.size(); i++) {
            try {
                let stack = ownerInventory.getStack(i);
                if (stack && stack.getItem().getId() != "minecraft:air") {
                    let id = stack.getItem().getId();
                    for (let j = 0; j < stealableItems.length; j++) {
                        if (id == stealableItems[j].id) {
                            ownerItems.push({
                                slot: i,
                                id: id,
                                count: stack.getCount(),
                                name: stack.getDisplayName() || stealableItems[j].name
                            });
                            break;
                        }
                    }
                }
            } catch(e) {
                continue;
            }
        }
        
        if (ownerItems.length === 0) {
            showStealHUD(player, "У хозяина нет предметов для кражи!");
            player.closeUI();
            return;
        }
        
        let randomIndex = Math.floor(Math.random() * ownerItems.length);
        let chosenItem = ownerItems[randomIndex];
        
        if (!chosenItem) {
            showStealHUD(player, "Ошибка при выборе предмета!");
            player.closeUI();
            return;
        }
        
        let itemId = chosenItem.id || "";
        let itemName = chosenItem.name || "Неизвестный предмет";
        let itemCount = chosenItem.count || 1;
        let itemSlot = chosenItem.slot || 0;
        let ownerName = owner.getName() || "";
        let ownerPos = owner.getPosition();
        let playerStartPos = player.getPosition();
        
        if (!itemId) {
            showStealHUD(player, "Ошибка: ID предмета пустой!");
            player.closeUI();
            return;
        }
        
        player.closeUI();
        
        // Старт кражи
        showStealHUD(player, "Обворовываем хозяина... 0%");
        player.playSound("mp.sounds:trs.ui.skillcheck", pos.x, pos.y, pos.z, 0.5, 1.3);
        
        entityData.setInt("stealTimer", 0);
        entityData.setInt("stealSlot", itemSlot);
        entityData.setString("stealOwner", ownerName);
        entityData.setString("stealItemName", itemName);
        entityData.setInt("stealItemCount", itemCount);
        entityData.setString("stealItemId", itemId);
        entityData.setString("stealing", "true");
        entityData.setDouble("stealOwnerX", ownerPos.x);
        entityData.setDouble("stealOwnerY", ownerPos.y);
        entityData.setDouble("stealOwnerZ", ownerPos.z);
        entityData.setDouble("stealPlayerStartX", playerStartPos.x);
        entityData.setDouble("stealPlayerStartY", playerStartPos.y);
        entityData.setDouble("stealPlayerStartZ", playerStartPos.z);
        
        c.scheduleScript(1, function checkTimer(context) {
            try {
                let p = context.getPlayer();
                if (!p) return;
                
                let ed = p.getEntityData();
                if (!ed || !ed.has("stealing")) return;
                
                let currentTime = ed.getInt("stealTimer");
                let newTime = currentTime + 1;
                ed.setInt("stealTimer", newTime);
                
                // Проверка позиции вора
                let playerStartX = ed.getDouble("stealPlayerStartX");
                let playerStartY = ed.getDouble("stealPlayerStartY");
                let playerStartZ = ed.getDouble("stealPlayerStartZ");
                let currentPlayerPos = p.getPosition();
                
                if (Math.abs(currentPlayerPos.x - playerStartX) > 2 || 
                    Math.abs(currentPlayerPos.y - playerStartY) > 2 || 
                    Math.abs(currentPlayerPos.z - playerStartZ) > 2) {
                    showStealHUD(p, "Вы отошли! Кража прервана!");
                    p.playSound("mp.sounds:trs.ui.skillcheck_fail", p.getPosition().x, p.getPosition().y, p.getPosition().z, 0.5, 1.0);
                    clearStealData(ed);
                    p.closeUI();
                    return;
                }
                
                // Проверка позиции хозяина
                let ownerNameCheck = ed.getString("stealOwner");
                if (ownerNameCheck && ownerNameCheck != "") {
                    let ownerCheck = context.getServer().getPlayer(ownerNameCheck);
                    if (ownerCheck) {
                        let ownerPosX = ed.getDouble("stealOwnerX");
                        let ownerPosY = ed.getDouble("stealOwnerY");
                        let ownerPosZ = ed.getDouble("stealOwnerZ");
                        let currentOwnerPos = ownerCheck.getPosition();
                        
                        if (Math.abs(currentOwnerPos.x - ownerPosX) > 1 || 
                            Math.abs(currentOwnerPos.y - ownerPosY) > 1 || 
                            Math.abs(currentOwnerPos.z - ownerPosZ) > 1) {
                            showStealHUD(p, "Хозяин ушёл! Кража прервана!");
                            p.playSound("mp.sounds:trs.ui.skillcheck_fail", p.getPosition().x, p.getPosition().y, p.getPosition().z, 0.5, 1.0);
                            clearStealData(ed);
                            p.closeUI();
                            return;
                        }
                    } else {
                        showStealHUD(p, "Хозяин ушёл! Кража прервана!");
                        clearStealData(ed);
                        p.closeUI();
                        return;
                    }
                }
                
                // Обновление прогресса каждые 20 тиков (1 секунда)
                if (newTime % 20 == 0) {
                    let progress = Math.floor((newTime / 60) * 100);
                    if (progress <= 100) {
                        showStealHUD(p, "Обворовываем хозяина... " + progress + "%");
                        let soundNum = progress <= 33 ? "1" : progress <= 66 ? "2" : "3";
                        p.playSound("mp.sounds:trs.ui.comp_key" + soundNum, p.getPosition().x, p.getPosition().y, p.getPosition().z, 0.3, 1.0);
                    }
                }
                
                // Завершение через 3 секунды (60 тиков)
                if (newTime >= 60) {
                    let ownerName2 = ed.getString("stealOwner");
                    let slot2 = ed.getInt("stealSlot");
                    let itemName2 = ed.getString("stealItemName");
                    let itemId2 = ed.getString("stealItemId");
                    let itemCount2 = ed.getInt("stealItemCount");
                    
                    if (ownerName2 && ownerName2 != "") {
                        let owner2 = context.getServer().getPlayer(ownerName2);
                        if (owner2) {
                            try {
                                let stack2 = owner2.getInventory().getStack(slot2);
                                if (stack2 && stack2.getItem().getId() != "minecraft:air") {
                                    owner2.getInventory().setStack(slot2, null);
                                    
                                    let stolenItem = mappet.createItem(itemId2, itemCount2 || 1);
                                    if (stolenItem) {
                                        p.giveItem(stolenItem);
                                    }
                                    
                                    showStealHUD(p, "Вы успешно украли " + (itemName2 || "предмет") + " у хозяина!");
                                    
                                    let pos2 = p.getPosition();
                                    if (pos2) {
                                        p.playSound("mp.sounds:trs.items.item_throw", pos2.x, pos2.y, pos2.z, 0.5, 1.5);
                                    }
                                } else {
                                    showStealHUD(p, "Предмет уже исчез!");
                                }
                            } catch(e) {
                                showStealHUD(p, "Ошибка при краже предмета!");
                            }
                        } else {
                            showStealHUD(p, "Хозяин не найден!");
                        }
                    } else {
                        showStealHUD(p, "Ошибка: имя хозяина не сохранено!");
                    }
                    
                    clearStealData(ed);
                    p.closeUI();
                } else {
                    context.scheduleScript(1, checkTimer);
                }
            } catch(e) {
                try {
                    let p = context.getPlayer();
                    if (p) p.closeUI();
                } catch(e2) {}
            }
        });
        
    } catch(e) {
        try {
            player.closeUI();
        } catch(e2) {}
    }
}