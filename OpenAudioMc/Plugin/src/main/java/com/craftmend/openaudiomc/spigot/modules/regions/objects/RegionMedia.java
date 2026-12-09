package com.craftmend.openaudiomc.spigot.modules.regions.objects;

import com.craftmend.openaudiomc.OpenAudioMc;
import com.craftmend.openaudiomc.api.media.Media;
import com.craftmend.openaudiomc.generic.storage.enums.StorageKey;
import com.craftmend.openaudiomc.api.media.MediaFlag;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

public class RegionMedia extends Media {

    public RegionMedia(String source, int volume, int fadeTimeMs, Boolean loop) {
        super(source);
        // Regions are matched by source, so the id follows the source. A random id differs per world and
        // changes when the media cache is dropped, and then the stop packet names an id the client never got.
        setMediaId(UUID.nameUUIDFromBytes(("region:" + source).getBytes(StandardCharsets.UTF_8)).toString());
        setLoop(loop);
        if (loop) setDoPickup(OpenAudioMc.getInstance().getConfiguration().getBoolean(StorageKey.SETTINGS_REGIONS_SYNC));
        setFadeTime(fadeTimeMs);
        setVolume(volume);
        setFlag(MediaFlag.REGION);
    }

}
