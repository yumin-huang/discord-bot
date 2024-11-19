const { Events, ActivityType } = require('discord.js')
const chalk = require('chalk')
const schedule = require('node-schedule')

// ============================================
// =================== MAIN ===================
// ============================================

module.exports = {
    name: Events.ClientReady,
	execute: (client) => {

        console.log(chalk.hex("#FFBBFD").bold(`${client.user.tag} 已上線✅`))

        // client.user.setActivity({
        //     name: "關於我在無意間被隔壁的天使變成廢柴這件事",
        //     type: ActivityType.Watching
        // })


        // // 排程提示
        // const executeTask = () => {
        //     const testChannel = client.channels.cache.get("")
        // }

        // const times = ['0 17 * * *'];
        
        // times.forEach(time => {
        //     schedule.scheduleJob(time, executeTask)
        // })

        // 機器人啟動提示
        const channel = client.channels.cache.get('')
        channel.send("```" + client.user.tag + "已上線✅```")
    }
}