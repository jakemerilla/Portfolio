// Run only on the server. Keep provider credentials out of the browser and repository.
function createNotificationWorker({readStore, saveStore}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const owner = process.env.OWNER_EMAIL || 'jakemerilla7@gmail.com';
  let running = false;
  let requested = false;

  async function deliver() {
    if (!apiKey || !from) return;
    if (running) { requested = true; return; }
    running = true;
    try {
      const due = readStore().bookings.filter(b =>
        b.notification?.status === 'pending' && b.notification.nextAttempt <= Date.now());
      for (const booking of due) {
        let sent = false;
        try {
          const response = await fetch('https://api.resend.com/emails', {
            method:'POST',
            headers:{
              Authorization:'Bearer ' + apiKey,
              'Content-Type':'application/json',
              'Idempotency-Key':'portfolio-booking/' + booking.id
            },
            body:JSON.stringify({
              from, to:[owner], reply_to:booking.email,
              subject:'Portfolio appointment booked',
              text:[
                'Hello Jake,', '',
                'A visitor booked an appointment.', '',
                'Name: ' + booking.name,
                'Email: ' + booking.email,
                'Date: ' + booking.date,
                'Time: ' + booking.time + ' (Philippine time)',
                'Duration: ' + booking.duration + ' minutes', '',
                'Meeting details:', booking.details, '',
                'Jake O. Merilla',
                'Portfolio appointments'
              ].join('\n')
            }),
            signal:AbortSignal.timeout(15000)
          });
          sent = response.ok;
        } catch {
          // Leave the notification pending for a later retry.
        }
        // Re-read after the network request so new bookings are preserved.
        const store = readStore();
        const current = store.bookings.find(b => b.id === booking.id);
        if (!current?.notification || current.notification.status !== 'pending') continue;
        const attempts = current.notification.attempts + 1;
        current.notification = sent
          ? {status:'sent', attempts, sentAt:new Date().toISOString()}
          : {status:'pending', attempts, nextAttempt:Date.now() + Math.min(3600000, 60000 * 2 ** Math.min(attempts - 1, 6))};
        saveStore(store);
        if (!sent) console.warn('Appointment notification failed; retry scheduled.');
      }
    } catch {
      console.error('Unable to process appointment notifications.');
    } finally {
      running = false;
      if (requested) {
        requested = false;
        setImmediate(() => void deliver());
      }
    }
  }

  function start() {
    if (!apiKey || !from) {
      console.warn('Email notifications require RESEND_API_KEY and EMAIL_FROM.');
      return;
    }
    void deliver();
    setInterval(() => void deliver(), 60000).unref();
  }
  return {deliver, start, configured:Boolean(apiKey && from)};
}

module.exports = {createNotificationWorker};
