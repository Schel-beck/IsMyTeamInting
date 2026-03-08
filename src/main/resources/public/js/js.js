
let API_key = "RGAPI-31960f29-3d8a-4450-a5b5-7fd65aadeb67";

let gameName = "";
let tagLine = "";
let euwUrl = "https://europe.api.riotgames.com";
let puuid  = "";
let allTeammates = [];

function searchFunction(){
    data();
}

async function data(){
    gameName = document.getElementById("summonerName").value;
    tagLine = document.getElementById("tagLine").value;
    let findPuuid2 = "/riot/account/v1/accounts/by-riot-id/"
        +gameName+"/"+tagLine+"?api_key="+API_key;
    let findPuuid = euwUrl+findPuuid2;
    const dataPuuid = await fetch(findPuuid);
    console.log(dataPuuid);
    const dataPuuid2 = await dataPuuid.json();
    console.log(dataPuuid2);
    puuid = dataPuuid2.puuid;
    console.log(puuid);
    let findMatches =
        euwUrl+"/lol/match/v5/matches/by-puuid/"+puuid+
        "/ids?type=ranked&start=0&count=20&api_key="+API_key;
    const dataMatchesId = await fetch(findMatches);
    console.log(dataMatchesId);
    let  dataMatchesId2 = await dataMatchesId.json();
    let  MatchesIdInString = dataMatchesId2.toString();
    const MatchesIdInArray = MatchesIdInString.match(/[^,\s]+/g);


    for (let i = 0; i < 20; i++) {
        let findMatchData = euwUrl+
            "/lol/match/v5/matches/"+MatchesIdInArray.at(i)+"?api_key=" +
            API_key;
        let matchData = await fetch(findMatchData);
        let matchData2 = await matchData.json();

        let participants = matchData2.info.participants;
        let me = participants.find(p => p.puuid === puuid);
        let teammates = participants.filter(
            p => p.teamId === me.teamId && p.puuid !== puuid
        );
        for (let player of teammates) {

            let cs = player.totalMinionsKilled + player.neutralMinionsKilled;

            let kda = (player.kills + player.assists) / Math.max(1, player.deaths);

            let stats = {
                role: player.teamPosition,
                champion: player.championName,
                kills: player.kills,
                deaths: player.deaths,
                assists: player.assists,
                kda: kda,
                cs: cs,
                damageDealt: player.totalDamageDealtToChampions,
                damageTaken: player.totalDamageTaken
            };
            allTeammates.push(stats);
        }
    }
    console.log(allTeammates);

    let roles = {
        TOP: [],
        JUNGLE: [],
        MIDDLE: [],
        BOTTOM: [],
        UTILITY: []
    };

    for (let player of allTeammates) {

        if(player.role === "") continue;

        if (roles[player.role]) {
            roles[player.role].push(player);
        }

    }
    for (let role in roles) {

        if (roles[role].length === 0) continue;

        let averages = calculateAverage(roles[role]);

        console.log(role, averages);

    }
    for (let role in roles) {

        if (roles[role].length === 0) continue;

        let averages = calculateAverage(roles[role]);

        // Map your role names to card IDs
        let roleIdMap = {
            TOP: "top",
            JUNGLE: "jungle",
            MIDDLE: "mid",
            BOTTOM: "adc",
            UTILITY: "support"
        };

        let card = document.getElementById(roleIdMap[role]);

        if(card){
            card.innerHTML = `
            <h2>${role}</h2>
            <p>KDA: ${averages.avgKDA}</p>
            <p>CS: ${averages.avgCS}</p>
            <p>Damage: ${averages.avgDamage}</p>
            <p>Damage Taken: ${averages.avgDamageTaken}</p>
        `;
        }
    }
}
function calculateAverage(players) {

    let totalKDA = 0;
    let totalCS = 0;
    let totalDamage = 0;
    let totalTaken = 0;

    for (let p of players) {
        totalKDA += p.kda;
        totalCS += p.cs;
        totalDamage += p.damageDealt;
        totalTaken += p.damageTaken;
    }

    return {
        avgKDA: (totalKDA / players.length).toFixed(2),
        avgCS: (totalCS / players.length).toFixed(0),
        avgDamage: (totalDamage / players.length).toFixed(0),
        avgDamageTaken: (totalTaken / players.length).toFixed(0)
    };

}






