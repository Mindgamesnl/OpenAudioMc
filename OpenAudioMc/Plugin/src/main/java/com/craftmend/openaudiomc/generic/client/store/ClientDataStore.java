package com.craftmend.openaudiomc.generic.client.store;

import com.craftmend.openaudiomc.generic.client.enums.DataStoreVersion;
import com.craftmend.openaudiomc.generic.database.internal.DataStore;
import com.craftmend.storm.api.markers.Column;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
public class ClientDataStore extends DataStore {

    @Column
    private UUID owner;
    @Column(
            storeAsBlob = true
    )
    private DataStoreVersion dataStoreVersion = DataStoreVersion.WINTER_UPDATE;
    // "never" is EPOCH rather than Instant.MIN: MIN does not fit in a SQL timestamp, which silently
    // wrapped into a year 169108098 date on older JVMs and throws outright from JDK 25 onwards.
    @Column private Instant lastSeen = Instant.EPOCH;
    @Column private Instant lastVoiceConnection = Instant.EPOCH;
    @Column private Boolean isVoiceBlocked = false;

    @Column(
            storeAsBlob = true
    )
    private TreeSet<String> recentVoicechatPeers = new TreeSet<>();

    @Column(
            storeAsBlob = true
    )
    private Set<UUID> blockedPlayers = new HashSet<>();

    public void pushPeerName(String name) {
        lastVoiceConnection = Instant.now();
        if (recentVoicechatPeers.size() > 15) {
            recentVoicechatPeers.remove(recentVoicechatPeers.last());
        }
        recentVoicechatPeers.add(name);
    }

}
