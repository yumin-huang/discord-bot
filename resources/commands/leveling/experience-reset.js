const {ApplicationCommandType, ApplicationCommandOptionType, EmbedBuilder} = require('discord.js')
const {query} = require('../../database')
const {Level} = require('../../utils/utils')

module.exports = {
    name: 'experience-reset',
    description: '重置經驗值或等級(此指令很危險，請謹慎使用!)',
    type: ApplicationCommandType.ChatInput,
    cooldown: 10,
    devs_only: true,
    options: [
        {
            name: "server",
            description: "重置全部成員的經驗值與等級(此指令很危險，請謹慎使用!)",
            type: ApplicationCommandOptionType.Subcommand,
        },
        {
            name: "user",
            description: "重置指定成員的經驗值與等級",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "user",
                    description: "使用者",
                    type: ApplicationCommandOptionType.User,
                }
            ]
        },
    ],
    execute: async (interaction) => {
		if (!interaction.inGuild()) return
		if (interaction.options._subcommand==="server") {
			await interaction.deferReply()
			const guild = interaction.guild
			const ranked = await query('select user_id from users where tier > 0')
			await query('update users set tier = default, level = default, experience = default, total_experience = default, rev = rev + 1')
			.then(async () => {
				for (const row of ranked) await Level.syncRole(row.user_id, 0).catch(() => {}) // 已退出伺服器的成員
				await interaction.editReply({
					embeds: [
						new EmbedBuilder()
						.setColor(0x00DC00)
						.setTitle("重置成功")
						.setDescription(`已重置${guild.name}全體成員的經驗與等級`)
					]
				})}
			).catch(async (error) => {
				await interaction.editReply({
					embeds: [
						new EmbedBuilder()
						.setColor(0xDC0000)
						.setTitle("重置失敗")
						.setDescription(`好像發生了一些錯誤ouo\n${error.message}`)
					]
				})}
			)
		}

		if (interaction.options._subcommand==="user") {
			await interaction.deferReply()
			const user = interaction.options?.getUser('user') || interaction.user
			const guild = interaction.guild

			if (user.bot||user.system) return await interaction.editReply({
				embeds: [
					new EmbedBuilder()
					.setColor(0xDC0000)
					.setTitle("重置失敗")
					.setDescription(`你不能對此類型的使用者進行此操作!`)
				]
			})

			if (!user) return await interaction.editReply({
				embeds: [
					new EmbedBuilder()
					.setColor(0xDC0000)
					.setTitle("重置失敗")
					.setDescription(`用戶不存在。`)
				]
			})

			await Level.update(user, () => ({ tier: 0, level: 1, experience: 0, total_experience: 0 }))
			.then(async () => {
				await interaction.editReply({
					embeds: [
						new EmbedBuilder()
						.setColor(0x00DC00)
						.setTitle("重置成功")
						.setDescription(`已重置<@${user.id}>的經驗與等級`)
					]
				})}
			).catch(async (error) => {
				await interaction.editReply({
					embeds: [
						new EmbedBuilder()
						.setColor(0xDC0000)
						.setTitle("重置失敗")
						.setDescription(`好像發生了一些錯誤ouo\n${error.message}`)
					]
				})}
			)
		}
    }
}