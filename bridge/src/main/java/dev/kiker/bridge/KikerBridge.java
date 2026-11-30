package dev.kiker.bridge;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import net.fabricmc.api.ModInitializer;
import net.fabricmc.fabric.api.event.player.UseBlockCallback;
import net.minecraft.item.Items;
import net.minecraft.server.network.ServerPlayerEntity;
import net.minecraft.text.Text;
import net.minecraft.util.ActionResult;
import net.minecraft.util.math.BlockPos;

public class KikerBridge implements ModInitializer {
    private final Map<UUID, Long> lastClick = new HashMap<>();
    @Override public void onInitialize() {
        UseBlockCallback.EVENT.register((player, world, hand, hit) -> {
            if (!player.getStackInHand(hand).isOf(Items.BLAZE_ROD)) return ActionResult.PASS;
            if (world.isClient()) return ActionResult.SUCCESS;
            if (!(player instanceof ServerPlayerEntity sender) || player.isSpectator()) return ActionResult.PASS;
            long now = System.currentTimeMillis();
            if (now - lastClick.getOrDefault(player.getUuid(), 0L) < 300) return ActionResult.SUCCESS;
            lastClick.put(player.getUuid(), now);
            ServerPlayerEntity bot = sender.getServer().getPlayerManager().getPlayer("Kiker");
            if (bot == null) {
                sender.sendMessage(Text.literal("Kiker is not connected."), true);
                return ActionResult.SUCCESS;
            }
            if (bot.getServerWorld() != sender.getServerWorld()) {
                sender.sendMessage(Text.literal("Kiker is in another dimension."), true);
                return ActionResult.SUCCESS;
            }
            BlockPos pos = hit.getBlockPos();
            // System message, not normal player chat. Coordinates identify the selected block.
            bot.sendMessage(Text.literal("[KIKER_PATH_V1] " + pos.getX() + " " + pos.getY() + " " + pos.getZ()), false);
            sender.sendMessage(Text.literal("Kiker target: " + pos.getX() + ", " + pos.getY() + ", " + pos.getZ()), true);
            return ActionResult.SUCCESS;
        });
    }
}
