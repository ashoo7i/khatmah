self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('ختمة',{body:e.data?e.data.text():'وردك ينتظرك',dir:'rtl',lang:'ar',silent:false,vibrate:[200,100,200]})));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(c=>c[0]?c[0].focus():clients.openWindow('./')))});
