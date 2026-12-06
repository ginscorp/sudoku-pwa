export function recordStorageLabel(record,remote=null){
 if(record.ackSeq==null)return 'На VPS';
 const confirmed=record.ackSeq>=record.events.length&&record.syncedRevision>=record.revision&&!!record.owner;
 if(confirmed)return 'На устройстве и VPS';
 return remote?'На устройстве · новые ходы ждут отправки':'На устройстве · ожидает синхронизации';
}
