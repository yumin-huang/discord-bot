const {ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder} = require('discord.js')
const {query} = require('../../database')
const {Level, Role, levelFields} = require('../../utils/utils')

module.exports = {
    name: 'code-use',
    description: '使用兌換碼',
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "code",
            description: "兌換碼",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    execute: async (interaction) => {
		if (!interaction.inGuild()) return
        await interaction.deferReply({ephemeral: true})
        const code = interaction.options.getString('code')

        const isValidCodeFormat = /^[A-Z0-9a-z]{15}$/.test(code)
        if (!code.startsWith("BOT")||!isValidCodeFormat) return await interaction.editReply({
            embeds: [
                new EmbedBuilder()
                .setColor(0xDC0000)
                .setTitle("使用失敗")
                .setDescription(`代碼格式錯誤`)
            ]
        })

        const result = (await query('select * from redeem_codes left join code_activations on redeem_codes.code = code_activations.code where redeem_codes.code =  ?', [code]))

        if (!result[0]) return await interaction.editReply({
            embeds: [
                new EmbedBuilder()
                .setColor(0xDC0000)
                .setTitle("使用失敗")
                .setDescription(`未知的代碼。`)
            ]
        })

        if (!result[0].status) return await interaction.editReply({
            embeds: [
                new EmbedBuilder()
                .setColor(0xDC0000)
                .setTitle("使用失敗")
                .setDescription(`該代碼已經被停用。`)
            ]
        })

        if (result[0].expiration_time) {
            let current_time = new Date()
            let expiration_time = new Date(result[0].expiration_time)
            if (current_time >= expiration_time) return await interaction.editReply({
                embeds: [
                    new EmbedBuilder()
                    .setColor(0xDC0000)
                    .setTitle("使用失敗")
                    .setDescription(`該代碼已經過期。`)
                ]
            })
        }

        const guild = interaction.guild
        const user = interaction.user

        let used = result.find(row => row.user_id === user.id)
        if (used) return await interaction.editReply({
            embeds: [
                new EmbedBuilder()
                .setColor(0xDC0000)
                .setTitle("使用失敗")
                .setDescription(`你已經使用過該代碼。`)
            ]
        })

        if (!(await Role.has(user.id, guild.id, result[0].user_groups))&&result[0].user_groups) return await interaction.editReply({
            embeds: [
                new EmbedBuilder()
                .setColor(0xDC0000)
                .setTitle("使用失敗")
                .setDescription(`你沒有權限使用該代碼。`)
            ]
        })

        const { type, amount, code_type } = result[0]

        try {
            if (code_type=="single_use") await query('update redeem_codes set use_count = use_count + 1, status = 0 where code = ?', [code])
            if (code_type=="multi_use")  await query('update redeem_codes set use_count = use_count + 1 where code = ?', [code])
            await query('insert into code_activations (user_id, code, activation_time) values(?, ?, ?)', [user.id, code, new Date()])

            const { before, after } = await Level.update(user, data => type==="experience" ? Level.addExperience(data, amount) : Level.shiftLevel(data, amount), true)
            const type_sentence = type==="experience" ? `${amount.toLocaleString()}點經驗值` : `${amount.toLocaleString()}個等級`
            await interaction.editReply({
                embeds: [
                    new EmbedBuilder()
                    .setColor(0x00DC00)
                    .setTitle("代碼使用成功")
                    .setDescription(`已成功為您增加了${type_sentence}。`)
                    .addFields(levelFields(before, after))
                ]
            })
        } catch (error) {
            await interaction.editReply({
                embeds: [
                    new EmbedBuilder()
                    .setColor(0xDC0000)
                    .setTitle("代碼使用失敗")
                    .setDescription(`好像發生了一些錯誤ouo\n${error.message}`)
                ]
            })
        }
    }
}
