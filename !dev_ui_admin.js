// ====================================================================
// ГЛАВНОЕ МЕНЮ АДМИНКИ
// ====================================================================

function main(c) {
    if (!c.getPlayer().getMinecraftPlayer().func_70003_b(1, "/gamemode 1")) return
    let world = c.getServer().getWorld(0)
    let s = c.getSubject();
    let entityData = s.getEntityData();
    let pos = s.getPosition()
    
    let ui = mappet.createUI(c, "admin_main_handler").background();
    ui.current.keybind(2, "gm_1", "Creative");
    ui.current.keybind(3, "gm_2", "Adventure");
    ui.current.keybind(4, "gm_3", "Spectator");
    
    let players = Java.from(c.getServer().getAllPlayers())
    let playerNames = players.map(function(p) {return p.getName()});
    
    let select = 0;
    for (let i in players) {
        if (players[i].getName() == s.getName()) select = i;
    }
    
    let mainlt = ui.layout();
    mainlt.current.id("mainlt").rx(0.5, 0).ry(0.5, 0).rw(0, 100).rh(0, 100).anchor(0.5, 0.5).visible(true);
    mainlt.graphics().rx(0.5, 0).ry(0.5, 0).rw(1, 0).rh(1, 0).anchor(0.5, 0.5).gradient(0x836c6c5e, 0x8320201c).rwh(1, 1);
    
    let playerList = mainlt.stringList(playerNames, select).id("StringPlayer");
    playerList.rx(0, 0).ry(0, 0).rw(0, 70).rh(1, 100).anchor(1, 0).background(0x80000000);
    
    let adminBtn = mainlt.icon("adminpanel_user").id("admin_panel");
    adminBtn.rx(0.5, -18).ry(0.5, -19).wh(20, 20).anchor(0.5).tooltip("Админ-панель");
    
    let giveBtn = mainlt.icon("material").id("give_panel");
    giveBtn.rx(0.5, 0).ry(0.5, -19).wh(20, 20).anchor(0.5).tooltip("Выдать предмет");
    
    let roleBtn = mainlt.icon("emoji_cool").id("role_panel");
    roleBtn.rx(0.5, 19).ry(0.5, -19).wh(20, 20).anchor(0.5).tooltip("Смена ролей");
    
    let blockBtn = mainlt.icon("tools_tnt").id("blockBreak");
    blockBtn.rx(0.5, -18).ry(0.5, 2).wh(20, 20).anchor(0.5).tooltip("Разрушение блоков");
    
    s.openUI(ui, true);
    entityData.setString("inUI", "ui_admin")
    
    let canDestroy = c.getServer().getStates().getString("canDestroyBlocks") == "true";
    let uiContext = s.getUIContext();
    uiContext.get("blockBreak").tooltip("Разрушение блоков: " + (canDestroy ? "§aразрешено" : "§cзапрещено"));
    uiContext.sendToPlayer()
}

// ====================================================================
// ОБРАБОТЧИК ГЛАВНОГО МЕНЮ
// ====================================================================

function admin_main_handler(c) {
    try {
        let s = c.getSubject();
        let entityData = s.getEntityData();
        let pos = s.getPosition();
        let uiContext = s.getUIContext();
        
        if (uiContext.isClosed()) {
            entityData.remove("inUI");
            return;
        }
        
        let last = uiContext.getLast();
        let data = uiContext.getData();
        
        if (last == "clickExit") {
            s.closeUI();
            return;
        }
        
        if (last == "admin_panel") {
            s.closeUI();
            s.executeScript("!dev_ui_admin.js", "openAdminMenu");
            return;
        }
        
        if (last == "give_panel") {
            s.closeUI();
            s.executeScript("!dev_ui_admin.js", "openGiveMenu");
            return;
        }
        
        if (last == "role_panel") {
            s.closeUI();
            s.executeScript("!dev_ui_admin.js", "openRoleMenu");
            return;
        }
        
        if (last == "blockBreak") {
            let canDestroy = c.getServer().getStates().getString("canDestroyBlocks") == "true";
            let newState = canDestroy ? "false" : "true";
            c.getServer().getStates().setString("canDestroyBlocks", newState);
            
            let allPlayers = c.getServer().getAllPlayers();
            for (let i = 0; i < allPlayers.size(); i++) {
                let player = allPlayers.get(i);
                player.getStates().setString("canDestroyBlocks", newState);
                player.sendActionBar("§6Админ " + (newState == "true" ? "§aразрешил" : "§cзапретил") + " §6разрушение блоков!");
            }
            
            uiContext.get("blockBreak").tooltip("Разрушение блоков: " + (newState == "true" ? "§aразрешено" : "§cзапрещено"));
            uiContext.sendToPlayer();
            s.playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 1.2);
            return;
        }
        
        let key = uiContext.getHotkey();
        if (key && key.startsWith("gm_")) {
            let puppet = c.getServer().getPlayer(data.getString("StringPlayer"));
            if (puppet) {
                puppet.setGameMode(parseInt(key.split("_")[1]));
                puppet.closeUI();
            }
        }
        
    } catch(e) {
        c.send("Ошибка в admin_main_handler: " + e);
    }
}

// ====================================================================
// АДМИН-ПАНЕЛЬ
// ====================================================================

function openAdminMenu(c) {
    let s = c.getSubject();
    let pos = s.getPosition();
    
    let ui = mappet.createUI(c, "admin_menu_handler").background().closable(true);
    ui.label("Нажмите, чтобы закрыть...").color(0x505050).rx(0.5, 0).ry(0.5, 100).wh(100, 8).anchor(0.5).labelAnchor(0.5);
    ui.click().id("clickExitAdmin").rxy(0.5, 0.5).rwh(1, 1).anchor(0.5).enabled(true);
    
    let lt = ui.layout();
    lt.current.id("adminMenu").rxy(0.5, 0.5).wh(200, 230).anchor(0.5).visible(true);
    
    let back = lt.graphics().rxy(0, 0).rwh(1, 1);
    back.rect(0, 0, 1, 1, 0xff191919).rw(1).rh(1, 0);
    back.rect(0, 0, 1, 1, 0xff252525).xy(0, 0).rw(1).h(18);
    
    lt.label("§6Админ-панель").rx(0.5, 0).ry(0.5, -100).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
    
    let btnStart = lt.button("§aЗапустить игру").id("adminStart");
    btnStart.rx(0.5, 0).ry(0.5, -70).wh(160, 22).anchor(0.5, 0.5).background(0x2d6b2d);
    
    let btnEnd = lt.button("§cЗавершить игру").id("adminEnd");
    btnEnd.rx(0.5, 0).ry(0.5, -40).wh(160, 22).anchor(0.5, 0.5).background(0x6b2d2d);
    
    let btnRestart = lt.button("§eПерезапустить").id("adminRestart");
    btnRestart.rx(0.5, 0).ry(0.5, -10).wh(160, 22).anchor(0.5, 0.5).background(0x6b6b2d);
    
    let btnLobby = lt.button("§7Телепорт в лобби").id("adminLobby");
    btnLobby.rx(0.5, 0).ry(0.5, 20).wh(160, 22).anchor(0.5, 0.5).background(0x3d3d3d);
    
    let btnSkip = lt.button("§bПропустить время").id("adminSkip");
    btnSkip.rx(0.5, 0).ry(0.5, 50).wh(160, 22).anchor(0.5, 0.5).background(0x2d6b6b);
    
    let btnPause = lt.button("§6Остановить/Запустить время").id("adminPause");
    btnPause.rx(0.5, 0).ry(0.5, 80).wh(160, 22).anchor(0.5, 0.5).background(0x6b4d2d);
    
    s.openUI(ui);
    s.playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1.0, 1.5);
}

function admin_menu_handler(c) {
    try {
        let s = c.getSubject();
        let pos = s.getPosition();
        let uiContext = s.getUIContext();
        let last = uiContext.getLast();
        
        if (uiContext.isClosed()) {
            return;
        }
        
        if (last == "clickExitAdmin") {
            s.closeUI();
            return;
        }
        
        if (last == "adminStart") {
            s.send("§eЗапуск игры...");
            s.closeUI();
            c.executeCommand("/mappet script game.js start");
            return;
        }
        
        if (last == "adminEnd") {
            s.send("§eЗавершение игры...");
            s.closeUI();
            c.executeCommand("/mappet script game.js end");
            return;
        }
        
        if (last == "adminRestart") {
            s.send("§eПерезапуск игры...");
            s.closeUI();
            c.executeCommand("/mappet script game.js end");
            c.scheduleScript(20, function(context) {
                context.executeCommand("/mappet script game.js start");
                let admin = context.getServer().getPlayer(s.getName());
                if (admin) admin.send("§aИгра перезапущена!");
            });
            return;
        }
        
        if (last == "adminLobby") {
            let players2 = c.getServer().getAllPlayers();
            for (let i = 0; i < players2.size(); i++) {
                let p = players2.get(i);
                p.setPosition(-8.5, 22, 26.5);
                p.setGameMode(2);
                p.playSound("minecraft:entity.endermen.teleport", -8.5, 22, 26.5, 1, 1);
            }
            s.send("§aВсе игроки телепортированы в лобби!");
            s.closeUI();
            return;
        }
        
        if (last == "adminSkip") {
            let gameData2 = JSON.parse(c.getServer().getStates().getString("gameData"));
            let gameStatus = c.getServer().getStates().getString("!gameStatus");
            if (gameStatus != "running") {
                s.send("§eИгра не запущена!");
                return;
            }
            if (gameData2.stage == "sleep") {
                s.send("§eНочью нельзя пропустить время!");
                return;
            }
            gameData2.time = 0;
            c.getServer().getStates().setString("gameData", JSON.stringify(gameData2));
            s.send("§bВремя пропущено!");
            s.closeUI();
            return;
        }
        
        if (last == "adminPause") {
            let gameData2 = JSON.parse(c.getServer().getStates().getString("gameData"));
            gameData2.isContinues = gameData2.isContinues ? 0 : 1;
            c.getServer().getStates().setString("gameData", JSON.stringify(gameData2));
            s.send(gameData2.isContinues ? "§aВремя запущено!" : "§6Время остановлено!");
            s.closeUI();
            return;
        }
        
    } catch(e) {
        c.send("Ошибка в admin_menu_handler: " + e);
    }
}

// ====================================================================
// ВЫДАЧА ПРЕДМЕТОВ
// ====================================================================

function openGiveMenu(c) {
    let s = c.getSubject();
    let pos = s.getPosition();
    let players = Java.from(c.getServer().getAllPlayers());
    let playerNames = players.map(function(p) {return p.getName()});
    
    let ui = mappet.createUI(c, "give_handler").background().closable(true);
    ui.label("Нажмите, чтобы закрыть...").color(0x505050).rx(0.5, 0).ry(0.5, 100).wh(100, 8).anchor(0.5).labelAnchor(0.5);
    ui.click().id("clickExitGive").rxy(0.5, 0.5).rwh(1, 1).anchor(0.5).enabled(true);
    
    let lt = ui.layout();
    lt.current.id("giveMenu").rxy(0.5, 0.5).wh(220, 220).anchor(0.5).visible(true);
    
    let back = lt.graphics().rxy(0, 0).rwh(1, 1);
    back.rect(0, 0, 1, 1, 0xff191919).rw(1).rh(1, 0);
    back.rect(0, 0, 1, 1, 0xff252525).xy(0, 0).rw(1).h(18);
    
    lt.label("§6Выдача предметов").rx(0.5, 0).ry(0.5, -100).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
    
    let playerList = lt.stringList(playerNames).id("givePlayerList");
    playerList.rx(0.5, 0).ry(0.5, -55).rw(1, -20).rh(0, 40).anchor(0.5, 0.5);
    
    let itemsList = lt.column(2);
    itemsList.current.scroll().rx(0.5).ry(0.5, 35).rw(1, -10).rh(0, 100).anchor(0.5);
    
    let items = [
        {id: "shotgun", name: "Дробовик"},
        {id: "hammer", name: "Молоток"},
        {id: "rope", name: "Верёвка"},
        {id: "magnifier", name: "Лупа"},
        {id: "thermometer", name: "Градусник"},
        {id: "medkit", name: "Аптечка"},
        {id: "cameralens", name: "Объектив"},
        {id: "mineral3", name: "Камень изгнания"},
        {id: "mineral1", name: "Камень заточения"},
        {id: "ammo", name: "Патроны"},
        {id: "spray", name: "Спрей-краска"},
        {id: "gascan", name: "Канистра с бензином"},
        {id: "snowball", name: "Снежок"},
        {id: "vetka", name: "Плотная ветка"},
        {id: "doska", name: "Доска нечисти"},
        {id: "scrap", name: "Металлолом"}
    ];
    
    items.forEach(function(item) {
        let itemBtn = itemsList.button(item.name).id("giveBtn_" + item.id);
        itemBtn.rx(0.5, 0).ry(0, 0).wh(180, 20).anchor(0.5).background(0x2d2d2d);
    });
    
    s.openUI(ui);
    s.playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1.0, 1.5);
}

function give_handler(c) {
    try {
        let s = c.getSubject();
        let pos = s.getPosition();
        let uiContext = s.getUIContext();
        let last = uiContext.getLast();
        let data = uiContext.getData();
        
        if (uiContext.isClosed()) {
            return;
        }
        
        if (last == "clickExitGive") {
            s.closeUI();
            return;
        }
        
        if (last && last.startsWith("giveBtn_")) {
            let itemId = last.replace("giveBtn_", "");
            let targetPlayerName = data.getString("givePlayerList");
            
            if (!targetPlayerName || targetPlayerName == "") {
                s.send("§cВыберите игрока из списка!");
                return;
            }
            
            let targetPlayer = c.getServer().getPlayer(targetPlayerName);
            
            if (targetPlayer == null) {
                s.send("§cИгрок не найден!");
                return;
            }
            
            let item;
            let itemName = "";
            
            switch(itemId) {
                case "shotgun": item = mappet.createItem("hw25:shotgun"); itemName = "Дробовик"; break;
                case "hammer": item = mappet.createItem("hnt:hammer"); itemName = "Молоток"; break;
                case "rope": item = mappet.createItem("hw25:rope"); itemName = "Верёвка"; break;
                case "magnifier": item = mappet.createItem("hw25:magnifier"); itemName = "Лупа"; break;
                case "thermometer": item = mappet.createItem("hw25:thermometer"); itemName = "Градусник"; break;
                case "medkit": item = mappet.createItem("hnt:medkit"); itemName = "Аптечка"; break;
                case "cameralens": item = mappet.createItem("hnt:cameralens"); itemName = "Объектив"; break;
                case "mineral3": item = mappet.createItem(mappet.createCompound("{id:\"hnt:mineral3\",tag:{display:{Lore:[],Name:\"Камень изгнания\"}},Count:1b}")); itemName = "Камень изгнания"; break;
                case "mineral1": item = mappet.createItem(mappet.createCompound("{id:\"hnt:mineral1\",tag:{display:{Lore:[],Name:\"Камень заточения\"}},Count:1b}")); itemName = "Камень заточения"; break;
                case "ammo": item = mappet.createItem("hnt:ammo"); itemName = "Патроны"; break;
                case "spray": item = mappet.createItem("hnt:spray"); itemName = "Спрей-краска"; break;
                case "gascan": item = mappet.createItem("hnt:gascan"); itemName = "Канистра с бензином"; break;
                case "snowball": item = mappet.createItem("hw25:snowball"); itemName = "Снежок"; break;
                case "vetka": item = mappet.createItem("hw25:vetka"); itemName = "Плотная ветка"; break;
                case "doska": item = mappet.createItem("hw25:doska"); itemName = "Доска нечисти"; break;
                case "scrap": item = mappet.createItem("hnt:scrap1"); itemName = "Металлолом"; break;
            }
            
            if (item) {
                targetPlayer.giveItem(item);
                targetPlayer.send("§aВы получили " + itemName + " от администратора!");
                s.playSound("mp.sounds:trs.ui.serv_info", pos.x, pos.y, pos.z, 0.5, 1.5);
                targetPlayer.playSound("mp.sounds:trs.ui.serv_info", targetPlayer.getPosition().x, targetPlayer.getPosition().y, targetPlayer.getPosition().z, 0.5, 1.5);
            }
            s.closeUI();
            return;
        }
    } catch(e) {
        c.send("Ошибка в give_handler: " + e);
    }
}

// ====================================================================
// СМЕНА РОЛЕЙ
// ====================================================================

function openRoleMenu(c) {
    let s = c.getSubject();
    let pos = s.getPosition();
    let players = Java.from(c.getServer().getAllPlayers());
    let playerNames = players.map(function(p) {return p.getName()});
    
    let ui = mappet.createUI(c, "role_handler").background().closable(true);
    ui.label("Нажмите, чтобы закрыть...").color(0x505050).rx(0.5, 0).ry(0.5, 100).wh(100, 8).anchor(0.5).labelAnchor(0.5);
    ui.click().id("clickExitRole").rxy(0.5, 0.5).rwh(1, 1).anchor(0.5).enabled(true);
    
    let lt = ui.layout();
    lt.current.id("roleMenu").rxy(0.5, 0.5).wh(220, 220).anchor(0.5).visible(true);
    
    let back = lt.graphics().rxy(0, 0).rwh(1, 1);
    back.rect(0, 0, 1, 1, 0xff191919).rw(1).rh(1, 0);
    back.rect(0, 0, 1, 1, 0xff252525).xy(0, 0).rw(1).h(18);
    
    lt.label("§6Смена ролей").rx(0.5, 0).ry(0.5, -100).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
    
    let playerList = lt.stringList(playerNames).id("rolePlayerList");
    playerList.rx(0.5, 0).ry(0.5, -55).rw(1, -20).rh(0, 40).anchor(0.5, 0.5);
    
    lt.label("Выберите роль:").color(0x898b8a).rx(0.5, 0).ry(0.5, -10).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
    
    let roleRow = lt.row(0);
    roleRow.current.rx(0.5, 0).ry(0.5, 25).anchor(0, 0.5).x(20);
    
    let btnOwner = roleRow.button("§6Хозяин").id("roleBtn_owner");
    btnOwner.rx(0.5, 0).ry(0, 0).wh(60, 22).anchor(0).background(0x6b4d00);
    
    let btnStranger = roleRow.button("§aСтранник").id("roleBtn_stranger");
    btnStranger.rx(0.5, 0).ry(0, 0).wh(60, 22).anchor(0.5).background(0x004d00);
    
    let btnMonster = roleRow.button("§cНечисть").id("roleBtn_monster");
    btnMonster.rx(0.5, 0).ry(0, 0).wh(60, 22).anchor(0.5).background(0x4d0000);
    
    // ===== НОВАЯ КНОПКА ДЛЯ ДЕТЕКТИВА =====
    let btnDetective = roleRow.button("§bДетектив").id("roleBtn_detective");
    btnDetective.rx(0.5, 0).ry(0, 0).wh(60, 22).anchor(0.5).background(0x2d6b6b);
    // =====================================
    
    let btnReset = lt.button("§7Сбросить роль").id("roleBtn_reset");
    btnReset.rx(0.5, 0).ry(0.5, 60).wh(160, 22).anchor(0.5, 0.5).background(0x3d3d3d);
    
    s.openUI(ui);
    s.playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1.0, 1.5);
}

function role_handler(c) {
    try {
        let s = c.getSubject();
        let pos = s.getPosition();
        let uiContext = s.getUIContext();
        let last = uiContext.getLast();
        let data = uiContext.getData();
        
        if (uiContext.isClosed()) {
            return;
        }
        
        if (last == "clickExitRole") {
            s.closeUI();
            return;
        }
        
        if (last && last.startsWith("roleBtn_")) {
            let role = last.replace("roleBtn_", "");
            let targetPlayerName = data.getString("rolePlayerList");
            
            if (!targetPlayerName || targetPlayerName == "") {
                s.send("§cВыберите игрока из списка!");
                return;
            }
            
            let targetPlayer = c.getServer().getPlayer(targetPlayerName);
            
            if (targetPlayer == null) {
                s.send("§cИгрок не найден!");
                return;
            }
            
            let playerData = {};
            if (targetPlayer.getStates().has("playerData")) {
                playerData = JSON.parse(targetPlayer.getStates().getString("playerData"));
            }
            
            let roleNames = {
                "owner": "§6Хозяин",
                "stranger": "§aСтранник",
                "monster": "§cНечисть",
                "detective": "§bДетектив",
                "reset": "§7Сброшена"
            };
            
            if (role == "reset") {
                playerData.role = "";
                targetPlayer.getStates().setString("playerData", JSON.stringify(playerData));
                targetPlayer.send("§7Ваша роль была сброшена администратором!");
                s.send("§7Роль сброшена у игрока " + targetPlayerName);
            } else {
                playerData.role = role;
                targetPlayer.getStates().setString("playerData", JSON.stringify(playerData));
                targetPlayer.send("§6Администратор выдал вам роль: " + roleNames[role]);
                s.send("§aИгроку " + targetPlayerName + " выдана роль: " + roleNames[role]);
                
                // Если выдана роль детектива, сбрасываем кулдаун
                if (role == "detective") {
                    targetPlayer.getEntityData().setInt("lastDetectiveCheck", -1);
                    targetPlayer.getEntityData().setInt("detectiveChecks", 3);
                }
            }
            
            if (targetPlayer.getStates().has("updateHudInfo")) {
                targetPlayer.executeScript("hud_info.js");
            }
            s.playSound("mp.sounds:trs.ui.serv_info", pos.x, pos.y, pos.z, 0.5, 1.5);
            s.closeUI();
            return;
        }
    } catch(e) {
        c.send("Ошибка в role_handler: " + e);
    }
}