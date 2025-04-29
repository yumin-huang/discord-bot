// const {Events, Client, EmbedBuilder, Message} = require('discord.js')
// const config = require('../../../config.json')
// const client = require('../../../main')

// const time_conv = (time) => {
//     const date = new Date(time)
//     const pad = (text) => String(text).padStart(2, "0")

//     let year = date.getFullYear()
//     let month = pad(date.getMonth()+1)
//     let day = pad(date.getDate())

//     let hour = pad(date.getHours())
//     let minute = pad(date.getMinutes())
//     let second = pad(date.getSeconds())
    
//     return `${year}-${month}-${day} ${hour}:${minute}:${second}`
// }
// const muteUsers = new Map()
// /**
// * @param {Client} client
// */

// module.exports = {
//     name: Events.GuildMemberUpdate,
//     execute: async (oldMember, newMember) => {
//         let oldStamp = oldMember.communicationDisabledUntilTimestamp || 0
//         let newStamp = newMember.communicationDisabledUntilTimestamp || 0
//         console.log("舊標籤: " + oldStamp)
//         console.log("新標籤: " + newStamp)

//         if (!oldStamp&&!newStamp) return
        
//         const channel = client.channels.cache.get(config.channel.record.moderation)
//         if (!channel) return

//         let embed = new EmbedBuilder()
//         .setAuthor({ name: newMember.user.username, iconURL: newMember.user.avatarURL() || "https://cdn.discordapp.com/embed/avatars/0.png" })
//         .setThumbnail(newMember.user.avatarURL() || "https://cdn.discordapp.com/embed/avatars/0.png")

//         if (oldStamp < newStamp) {
//             if (!muteUsers.has(newMember.id)) {
    
//                 embed.setDescription(`${newMember.user} 已被禁言\n解除時間: \`${time_conv(newStamp)}\``)
//                 channel.send({embeds: [embed]})
                
//             } else if (muteUsers.has(newMember.id)) {
    
//                 embed.setDescription(`${newMember.user} 已被延長禁言\n解除時間: \`${time_conv(newStamp)}\``)
//                 channel.send({embeds: [embed]})
//             }


//         }
        
        

//         if (newStamp == 0) {
//             embed.setDescription(`**${newMember.user} 的禁言已被手動解除**`)
//             channel.send({ embeds: [embed] })
//             muteUsers.delete(newMember.id)
//         }
//     }
// }