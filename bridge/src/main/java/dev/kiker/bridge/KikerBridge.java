package dev.kiker.bridge;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.ArrayList;
import java.util.List;
import net.fabricmc.fabric.api.message.v1.ServerMessageEvents;
import net.fabricmc.fabric.api.command.v2.CommandRegistrationCallback;
import net.minecraft.server.command.CommandManager;
import com.mojang.brigadier.arguments.StringArgumentType;
import net.fabricmc.fabric.api.event.lifecycle.v1.ServerTickEvents;
import net.minecraft.particle.DustParticleEffect;
import net.minecraft.particle.ParticleTypes;
import org.joml.Vector3f;
import net.minecraft.util.math.Vec3d;
import net.minecraft.world.RaycastContext;
import net.minecraft.util.hit.HitResult;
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
        CommandRegistrationCallback.EVENT.register((dispatcher, registryAccess, environment) -> {
            dispatcher.register(CommandManager.literal("kiker_route")
                .requires(source -> source.getEntity() instanceof ServerPlayerEntity p && p.getGameProfile().getName().equals("Kiker"))
                .then(CommandManager.argument("points", StringArgumentType.greedyString()).executes(context -> {
                    ServerPlayerEntity sender = context.getSource().getPlayerOrThrow();
                    String payload = StringArgumentType.getString(context, "points").trim();
            if (payload.equals("clear")) { routes.remove(sender.getUuid()); return 0; }
            if (payload.length() > 256) return 0;
            List<BlockPos> points = new ArrayList<>();
            try {
                for (String node : payload.split(";")) {
                    if (node.isBlank()) continue;
                    String[] xyz = node.split(",");
                    if (xyz.length != 3 || points.size() >= 16) break;
                    BlockPos pos = new BlockPos(Integer.parseInt(xyz[0]), Integer.parseInt(xyz[1]), Integer.parseInt(xyz[2]));
                    if (Math.abs((long)pos.getX()) > 30000000 || Math.abs((long)pos.getZ()) > 30000000 || pos.getY() < -64 || pos.getY() > 320) return 0;
                    if (pos.getSquaredDistance(sender.getBlockPos()) > 256 * 256) return 0;
                    points.add(pos);
                }
            } catch (NumberFormatException ex) { return 0; }
            routes.put(sender.getUuid(), points); routeTimes.put(sender.getUuid(), System.currentTimeMillis());
                    return 1;
                })));
        });
        // Suppress legacy service chat while older bot versions update.
        ServerMessageEvents.ALLOW_CHAT_MESSAGE.register((message, sender, params) ->
            !(sender.getGameProfile().getName().equals("Kiker") && message.getContent().getString().startsWith("[KIKER_ROUTE] ")));
        ServerTickEvents.END_SERVER_TICK.register(server -> {
            if (++ticks % 5 != 0) return;
            long now = System.currentTimeMillis();
            for (ServerPlayerEntity bot : server.getPlayerManager().getPlayerList()) {
                if (!bot.getGameProfile().getName().equals("Kiker")) continue;
                // Real server raycasts from the eye, same 5x3 sensor fan as the bot.
                Vec3d eye = bot.getEyePos();
                DustParticleEffect rayColor = new DustParticleEffect(new Vector3f(.3f, .75f, 1f), .45f);
                DustParticleEffect hitColor = new DustParticleEffect(new Vector3f(1f, .55f, .12f), .9f);
                for (float pitchOffset : new float[] {-22.5f, 0f, 22.5f}) {
                    for (float yawOffset : new float[] {-45f, -22.5f, 0f, 22.5f, 45f}) {
                        Vec3d direction = Vec3d.fromPolar(Math.max(-89f, Math.min(89f, bot.getPitch() - pitchOffset)), bot.getYaw() - yawOffset);
                        Vec3d far = eye.add(direction.multiply(24));
                        var hit = bot.getServerWorld().raycast(new RaycastContext(eye, far, RaycastContext.ShapeType.COLLIDER, RaycastContext.FluidHandling.NONE, bot));
                        Vec3d end = hit.getPos();
                        for (ServerPlayerEntity viewer : server.getPlayerManager().getPlayerList()) {
                            if (viewer == bot || viewer.getServerWorld() != bot.getServerWorld() || viewer.squaredDistanceTo(bot) > 40 * 40) continue;
                            for (int dot = 1; dot <= 10; dot++) {
                                Vec3d point = eye.lerp(end, dot / 10.0);
                                bot.getServerWorld().spawnParticles(viewer, rayColor, true, point.x, point.y, point.z, 1, 0, 0, 0, 0);
                            }
                            if (hit.getType() != HitResult.Type.MISS) bot.getServerWorld().spawnParticles(viewer, hitColor, true, end.x, end.y, end.z, 2, .02, .02, .02, 0);
                        }
                    }
                }
                if (now - routeTimes.getOrDefault(bot.getUuid(), 0L) > 4500) continue;
                List<BlockPos> points = routes.get(bot.getUuid());
                if (points == null) continue;
                DustParticleEffect green = new DustParticleEffect(new Vector3f(.15f, 1f, .35f), 1.4f);
                for (ServerPlayerEntity viewer : server.getPlayerManager().getPlayerList()) {
                    if (viewer == bot || viewer.getServerWorld() != bot.getServerWorld() || viewer.squaredDistanceTo(bot) > 128 * 128) continue;
                    BlockPos previous = null;
                    for (BlockPos pos : points) {
                        bot.getServerWorld().spawnParticles(viewer, green, true, pos.getX() + .5, pos.getY() + .25, pos.getZ() + .5, 4, .1, .02, .1, 0);
                        if (previous != null && previous.getSquaredDistance(pos) <= 25) {
                            for (int step = 1; step < 4; step++) {
                                double u = step / 4.0;
                                bot.getServerWorld().spawnParticles(viewer, green, true,
                                    previous.getX() + .5 + (pos.getX() - previous.getX()) * u,
                                    previous.getY() + .25 + (pos.getY() - previous.getY()) * u,
                                    previous.getZ() + .5 + (pos.getZ() - previous.getZ()) * u, 1, 0, 0, 0, 0);
                            }
                        }
                        previous = pos;
                    }
                    BlockPos target = targets.get(bot.getUuid());
                    if (target != null) bot.getServerWorld().spawnParticles(viewer, ParticleTypes.END_ROD, true, target.getX() + .5, target.getY() + 1.3, target.getZ() + .5, 3, .15, .3, .15, .005);
                }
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
            bot.sendMessage(Text.literal("[KIKER_BRIDGE_V2]"), false);
            targets.put(bot.getUuid(), pos);
            routes.remove(bot.getUuid());
            // System message, not normal player chat. Coordinates identify the selected block.
            bot.sendMessage(Text.literal("[KIKER_PATH_V1] " + pos.getX() + " " + pos.getY() + " " + pos.getZ()), false);
            sender.sendMessage(Text.literal("Kiker target: " + pos.getX() + ", " + pos.getY() + ", " + pos.getZ()), true);
            return ActionResult.SUCCESS;
        });
    }
}
