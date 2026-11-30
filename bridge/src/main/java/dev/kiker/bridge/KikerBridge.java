package dev.kiker.bridge;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.ArrayList;
import java.util.List;
import net.fabricmc.fabric.api.message.v1.ServerMessageEvents;
import net.fabricmc.fabric.api.event.lifecycle.v1.ServerTickEvents;
import net.minecraft.particle.DustParticleEffect;
import net.minecraft.particle.ParticleTypes;
import org.joml.Vector3f;
import net.fabricmc.api.ModInitializer;
import net.fabricmc.fabric.api.event.player.UseBlockCallback;
import net.minecraft.item.Items;
import net.minecraft.server.network.ServerPlayerEntity;
import net.minecraft.text.Text;
import net.minecraft.util.ActionResult;
import net.minecraft.util.math.BlockPos;

public class KikerBridge implements ModInitializer {
    private final Map<UUID, Long> lastClick = new HashMap<>();
    private final Map<UUID, List<BlockPos>> routes = new HashMap<>();
    private final Map<UUID, Long> routeTimes = new HashMap<>();
    private final Map<UUID, BlockPos> targets = new HashMap<>();
    private int ticks = 0;
    @Override public void onInitialize() {
        ServerMessageEvents.ALLOW_CHAT_MESSAGE.register((message, sender, params) -> {
            String text = message.getContent().getString();
            if (!sender.getGameProfile().getName().equals("Kiker") || !text.startsWith("[KIKER_ROUTE] ")) return true;
            String payload = text.substring("[KIKER_ROUTE] ".length()).trim();
            if (payload.equals("clear")) { routes.remove(sender.getUuid()); return false; }
            if (text.length() > 256) return false;
            List<BlockPos> points = new ArrayList<>();
            try {
                for (String node : payload.split(";")) {
                    if (node.isBlank()) continue;
                    String[] xyz = node.split(",");
                    if (xyz.length != 3 || points.size() >= 16) break;
                    BlockPos pos = new BlockPos(Integer.parseInt(xyz[0]), Integer.parseInt(xyz[1]), Integer.parseInt(xyz[2]));
                    if (Math.abs((long)pos.getX()) > 30000000 || Math.abs((long)pos.getZ()) > 30000000 || pos.getY() < -64 || pos.getY() > 320) return false;
                    if (pos.getSquaredDistance(sender.getBlockPos()) > 256 * 256) return false;
                    points.add(pos);
                }
            } catch (NumberFormatException ex) { return false; }
            routes.put(sender.getUuid(), points); routeTimes.put(sender.getUuid(), System.currentTimeMillis());
            return false;
        });
        ServerTickEvents.END_SERVER_TICK.register(server -> {
            if (++ticks % 10 != 0) return;
            long now = System.currentTimeMillis();
            for (ServerPlayerEntity bot : server.getPlayerManager().getPlayerList()) {
                if (!bot.getGameProfile().getName().equals("Kiker")) continue;
                if (now - routeTimes.getOrDefault(bot.getUuid(), 0L) > 4500) continue;
                List<BlockPos> points = routes.get(bot.getUuid());
                if (points == null) continue;
                DustParticleEffect green = new DustParticleEffect(new Vector3f(.2f, 1f, .45f), .85f);
                for (BlockPos pos : points) {
                    bot.getServerWorld().spawnParticles(green, pos.getX() + .5, pos.getY() + .12, pos.getZ() + .5, 3, .18, .025, .18, 0);
                }
                BlockPos target = targets.get(bot.getUuid());
                if (target != null) bot.getServerWorld().spawnParticles(ParticleTypes.END_ROD, target.getX() + .5, target.getY() + 1.15, target.getZ() + .5, 2, .15, .2, .15, .005);
            }
        });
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
            targets.put(bot.getUuid(), pos);
            routes.remove(bot.getUuid());
            // System message, not normal player chat. Coordinates identify the selected block.
            bot.sendMessage(Text.literal("[KIKER_PATH_V1] " + pos.getX() + " " + pos.getY() + " " + pos.getZ()), false);
            sender.sendMessage(Text.literal("Kiker target: " + pos.getX() + ", " + pos.getY() + ", " + pos.getZ()), true);
            return ActionResult.SUCCESS;
        });
    }
}
