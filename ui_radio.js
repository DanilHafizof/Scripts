function main(c) {
    try {
        let player = c.getPlayer();
        let pos = player.getPosition();
        let entityData = player.getEntityData();
        
        // Проверяем дистанцию до радио
        let radioPos = mappet.vector(-9.5, 23, 19.5);
        if (radioPos.distance(player.getPosition()) > 3) {
            player.send("§cВы слишком далеко от радио!");
            return;
        }
        
        // Получаем папку с песнями через Java File
        let File = Java.type("java.io.File");
        let soundDir = new File("config/mappet/sounds/hnt/items");
        let files = [];
        
        if (!soundDir.exists()) {
            soundDir = new File("./config/mappet/sounds/hnt/items");
            
            if (!soundDir.exists()) {
                player.send("§cПапка с музыкой не найдена!");
                player.send("§7Путь: " + soundDir.getAbsolutePath());
                return;
            }
        }
        
        if (!soundDir.isDirectory()) {
            player.send("§cПуть не является папкой!");
            player.send("§7Путь: " + soundDir.getAbsolutePath());
            return;
        }
        
        try {
            let fileList = soundDir.list();
            if (!fileList || fileList.length === 0) {
                player.send("§cПапка пуста! Нет файлов .ogg");
                player.send("§7Путь: " + soundDir.getAbsolutePath());
                return;
            }
            
            for (let i = 0; i < fileList.length; i++) {
                let fileName = fileList[i];
                if (typeof fileName === 'string' && fileName.startsWith("host") && fileName.endsWith(".ogg")) {
                    files.push(fileName);
                }
            }
        } catch(e) {
            player.send("§cОшибка при чтении папки: " + e);
            return;
        }
        
        if (files.length === 0) {
            player.send("§cНет доступных песен в папке!");
            player.send("§7Ищите файлы host*.ogg в:");
            player.send("§7" + soundDir.getAbsolutePath());
            return;
        }
        
        files.sort(function(a, b) {
            let numA = parseInt(a.replace("host", "").replace(".ogg", "")) || 0;
            let numB = parseInt(b.replace("host", "").replace(".ogg", "")) || 0;
            return numA - numB;
        });
        
        let ui = mappet.createUI(c, "handler_radio").background().closable(true);
        ui.label("Нажмите, чтобы закрыть...").color(0x505050).rx(0.5, 0).ry(0.5, 100).wh(100, 8).anchor(0.5).labelAnchor(0.5);
        ui.click().id("clickExit").rxy(0.5, 0.5).rwh(1, 1).anchor(0.5);
        
        let lt = ui.layout();
        lt.current.id("radioMenu").rxy(0.5, 0.5).wh(180, 220).anchor(0.5).visible(true);
        
        let back = lt.graphics().rxy(0, 0).rwh(1, 1);
        back.rect(0, 0, 1, 1, 0xff191919).rw(1).rh(1, 18);
        back.rect(0, 0, 1, 1, 0xff252525).xy(0, 0).rw(1).h(-18);
        
        lt.label("§6Выберите песню").rx(0.5, 0).ry(0.5, -118).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
        lt.label("§7Сейчас играет: §f" + (entityData.getString("currentSong") || "ничего")).rx(0.5, 0).ry(0.5, -100).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
        lt.label("§7Найдено песен: §f" + files.length).rx(0.5, 0).ry(0.5, -83).anchor(0.5, 0.5).labelAnchor(0.5, 0.5);
        
        let clmn = lt.column(2);
        clmn.current.scroll().rx(0.5, 0).ry(0.5, -15).rw(0, 160).rh(0, 110).anchor(0.5, 0.5);
        
        for (let i = 0; i < files.length; i++) {
            let fileName = files[i];
            let displayName = fileName.replace(".ogg", "");
            
            // названия
            if (displayName.startsWith("host")) {
                let num = displayName.replace("host", "");
                switch(num) {
                    case "":
                        displayName = "Анна Асти - Повело";
                        break;
                    case "1":
                        displayName = "Фонк";
                        break;
                    case "2":
                        displayName = "Песня 2";
                        break;
                    case "3":
                        displayName = "Песня 3";
                        break;
                    case "4":
                        displayName = "Песня 4";
                        break;
                    case "5":
                        displayName = "Песня 5";
                        break;
                    default:
                        displayName = "Песня " + num;
                }
            }
            // =====================================
            
            let btn = clmn.button("§f" + displayName).id("song_" + fileName);
            btn.rx(0.5, 0).ry(0, 0).wh(150, 20).anchor(0.5).background(0x2d2d2d);
            
            if (entityData.getString("currentSong") == fileName) {
                btn.background(0x2d6b2d);
            }
        }
        
        let btnStop = lt.button("§cОстановить музыку").id("stopMusic");
        btnStop.rx(0.5, 0).ry(0.5, 80).wh(140, 22).anchor(0.5, 0.5).background(0x6b2d2d);
        
        let btnRefresh = lt.button("§7Обновить").id("refreshMusic");
        btnRefresh.rx(0.5, 0).ry(0.5, 110).wh(140, 18).anchor(0.5, 0.5).background(0x3d3d3d);
        
        entityData.setString("inUI", "radio");
        player.openUI(ui);
        player.playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1.0, 1.5);
        
    } catch(e) {
        // Игнорируем ошибку
    }
}

function handler_radio(c) {
    try {
        let player = c.getPlayer();
        if (!player) return;
        
        let entityData = player.getEntityData();
        if (!entityData) return;
        
        let pos = player.getPosition();
        if (!pos) return;
        
        let uiContext = player.getUIContext();
        if (!uiContext) return;
        
        let last = uiContext.getLast();
        
        if (uiContext.isClosed()) {
            entityData.remove("inUI");
            return;
        }
        
        if (last == "clickExit") {
            player.closeUI();
            player.playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 1.2);
            return;
        }
        
        if (last == "stopMusic") {
            if (entityData.has("currentSong")) {
                let songName = entityData.getString("currentSong").replace(".ogg", "");
                c.getWorld().stopSound("mp.sounds:hnt.items." + songName);
            }
            entityData.remove("currentSong");
            player.send("§cМузыка остановлена!");
            player.playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 1.2);
            player.closeUI();
            player.executeScript("ui_radio");
            return;
        }
        
        if (last == "refreshMusic") {
            player.closeUI();
            player.executeScript("ui_radio");
            return;
        }
        
        if (last && last.startsWith("song_")) {
            let fileName = last.replace("song_", "");
            let songName = fileName.replace(".ogg", "");
            
            if (entityData.has("currentSong")) {
                let oldSong = entityData.getString("currentSong").replace(".ogg", "");
                c.getWorld().stopSound("mp.sounds:hnt.items." + oldSong);
            }
            
            try {
                // ГРОМКОСТЬ ЗДЕСЬ - ИЗМЕНИ 0.3 НА НУЖНОЕ ЗНАЧЕНИЕ
                c.getWorld().playSound("mp.sounds:hnt.items." + songName, -9.5, 23, 19.5, 0.1, 1.0);
                entityData.setString("currentSong", fileName);
                
                let displayName = fileName.replace(".ogg", "");
                if (displayName.startsWith("host")) {
                    let num = displayName.replace("host", "");
                    switch(num) {
                        case "": displayName = "Анна Асти - Повело"; break;
                        case "1": displayName = "Фонк"; break;
                        case "2": displayName = "Песня 2"; break;
                        case "3": displayName = "Песня 3"; break;
                        case "4": displayName = "Песня 4"; break;
                        case "5": displayName = "Песня 5"; break;
                        default: displayName = "Песня " + num;
                    }
                }
                player.send("§aСейчас играет: §f" + displayName);
                player.playSound("mp.sounds:trs.ui.serv_info", pos.x, pos.y, pos.z, 0.5, 1.5);
            } catch(e) {
                // Игнорируем ошибку
            }
            
            player.closeUI();
            player.executeScript("ui_radio");
            return;
        }
        
    } catch(e) {
        // Полностью игнорируем все ошибки в handler_radio
    }
}