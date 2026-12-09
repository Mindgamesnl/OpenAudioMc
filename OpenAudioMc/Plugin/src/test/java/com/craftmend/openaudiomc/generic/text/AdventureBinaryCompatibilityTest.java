package com.craftmend.openaudiomc.generic.text;

import com.craftmend.openaudiomc.generic.user.adapters.BungeeUserAdapter;
import com.craftmend.openaudiomc.generic.user.adapters.VelocityUserAdapter;
import com.craftmend.openaudiomc.spigot.modules.users.adapters.LegacySpigotUserAdapter;
import com.craftmend.openaudiomc.spigot.modules.users.adapters.SpigotUserAdapter;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.junit.runners.Parameterized;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.Arrays;
import java.util.Collection;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;

/**
 * Adventure 5, which current Paper and Velocity ship, turns ClickEvent.Action from an enum into a sealed
 * class whose constants are typed as their own subclasses. ClickEvent.Action.OPEN_URL therefore no longer
 * has the descriptor a class compiled against 4.x asks for, and reading it throws NoSuchFieldError on a
 * modern proxy. ClickEvent.openUrl and friends erase the same way in both majors, so building events
 * through those factories is the only form that links against every server we support.
 */
@RunWith(Parameterized.class)
@SuppressWarnings("deprecation") // LegacySpigotUserAdapter is deprecated, but still shipped and still in scope
public class AdventureBinaryCompatibilityTest {

    /**
     * Relocation rewrites the package but not the class or member names, so this matches whether or not
     * the shadow relocator has run. The Kyori-qualified prefix keeps the md_5 ClickEvent.Action that the
     * Spigot and Bungee adapters use on their non-rich fallback path out of it.
     */
    private static final String ADVENTURE_CLICK_ACTION = "adventure/text/event/ClickEvent$Action";

    @Parameterized.Parameters(name = "{0} must not read Adventure''s ClickEvent.Action")
    public static Collection<Object[]> cases() {
        return Arrays.asList(new Object[][]{
                {RichText.class},
                {VelocityUserAdapter.class},
                {BungeeUserAdapter.class},
                {SpigotUserAdapter.class},
                {LegacySpigotUserAdapter.class},
        });
    }

    @Parameterized.Parameter
    public Class<?> subject;

    @Test
    public void buildsClickEventsThroughTheFactories() throws Exception {
        String constantPool = new String(bytecodeOf(subject), "ISO-8859-1");

        assertFalse(
                subject.getSimpleName() + " reads ClickEvent.Action, which does not link against Adventure 5. "
                        + "Use ClickEvent.openUrl/runCommand, or go through RichText, instead.",
                constantPool.contains(ADVENTURE_CLICK_ACTION)
        );
    }

    private byte[] bytecodeOf(Class<?> type) throws Exception {
        String resource = "/" + type.getName().replace('.', '/') + ".class";
        try (InputStream in = type.getResourceAsStream(resource)) {
            assertNotNull("Unable to read bytecode for " + type, in);

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buffer = new byte[4096];
            int read;
            while ((read = in.read(buffer)) != -1) {
                out.write(buffer, 0, read);
            }
            return out.toByteArray();
        }
    }

}
