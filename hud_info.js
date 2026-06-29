function main(c) {try{
    let player = c.getSubject();
    let playerData = getPlayerData(player);

    if (playerData.role != "stranger" && playerData.role != "monster" && playerData.role != "detective") {
        player.closeHUD("CharacterInfo");
        return;
    }
    
    // ===== ДЕТЕКТИВ: специальный HUD =====
    if (playerData.role == "detective") {
        player.setupHUD("CharacterInfo");
        
        let gameData = getStateSilently(c.getServer(), "gameData");
        let currentDay = gameData.cycle || 0;
        let lastCheckDay = player.getEntityData().getInt("lastDetectiveCheck") || -1;
        
        let statusText = "";
        if (lastCheckDay == -1 || (currentDay - lastCheckDay) >= 3) {
            statusText = "§aГотов к проверке";
        } else {
            let daysLeft = 3 - (currentDay - lastCheckDay);
            statusText = "§cЖдать: " + daysLeft + " " + (daysLeft == 1 ? "день" : "дня");
        }
        
        // 0: Имя
        player.changeHUDMorph("CharacterInfo", 0, mappet.createMorph("{Color:10289049,Label:\""+ playerData.name +"\",Shadow:1b,AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"));
        // 1: Роль
        player.changeHUDMorph("CharacterInfo", 1, mappet.createMorph("{Color:5636095,Label:\"Детектив\",Shadow:1b,AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"));
        // 2: Описание роли
        player.changeHUDMorph("CharacterInfo", 2, mappet.createMorph("{Label:\"§7Вы профессиональный детектив, ваша задача выявить нечисть по повадкам, ведите себя деликатно и по-джентльменски\",Shadow:1b,AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"));
        // 3: Подсказка по проверке
        player.changeHUDMorph("CharacterInfo", 3, mappet.createMorph("{Label:\"§7Наведитесь на игрока которого хотите проверить, (\" + statusText + \")\",Shadow:1b,AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"));
        // 4: Статус кулдауна
        player.changeHUDMorph("CharacterInfo", 4, mappet.createMorph("{Label:\"§b\" + statusText,Shadow:1b,AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"));
        
        return;
    }
    // =====================================
    
    // ===== СТРАННИК / НЕЧИСТЬ =====
    if (!player.getDisplayedHUDs().has("CharacterInfo") || player.getStates().has("updateHudInfo")) {
        player.getStates().reset("updateHudInfo")
        player.setupHUD("CharacterInfo");
        player.changeHUDMorph("CharacterInfo", 0, mappet.createMorph("{Color:10289049,Label:\""+ playerData.name +"\",Shadow:1b,AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"));
        
        let roleColor = playerData.role == "stranger" ? 16646143 : 16723756;
        let roleName = playerData.role == "stranger" ? "Странник" : "Нечисть";
        
        player.changeHUDMorph("CharacterInfo", 1, mappet.createMorph("{Color:"+ roleColor +",Label:\""+ roleName +"\",Shadow:1b,AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"));
        player.changeHUDMorph("CharacterInfo", 2, mappet.createMorph("{Label:\""+ playerData.character +"\",Shadow:1b,AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"));
        player.changeHUDMorph("CharacterInfo", 3, mappet.createMorph("{Background:1426063360,Max:210,Color:15000804,Label:\""+ findInfo(strangerCharacter, playerData.character) +"\",AnchorY:0.0f,AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"));
        player.changeHUDMorph("CharacterInfo", 4, mappet.createMorph("{Label:\""+ playerData.behaviour +"\",Shadow:1b,AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"));
        player.changeHUDMorph("CharacterInfo", 5, mappet.createMorph("{Background:1426063360,Max:210,Color:15000804,Label:\""+ findInfo(strangerBehaviour, playerData.behaviour) +"\",AnchorY:0.0f,AnchorX:0.0f,Name:\"label\",ForcedSettings:0b}"));
    } else {
        player.closeHUD("CharacterInfo")
    }
    // =====================================
    
}catch(e){
    // c.send(e)
}
}

function findInfo(data, name) {
    for (var i = 0; i < data.length; i++) {
        if (data[i][0] === name) {
            return data[i][1];
        }
    }
    return "";
}