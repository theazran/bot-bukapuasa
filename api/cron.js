const axios = require('axios');
const moment = require('moment-timezone');
const data = require('../data.json');

module.exports = async (req, res) => {
    // Set zona waktu ke WITA (Asia/Makassar)
    const now = moment().tz('Asia/Makassar');

    // Format tanggal saat ini menjadi DD/MM
    const currentDate = now.format('DD/MM');
    const currentTime = now.format('HH:mm');

    console.log(`[${now.format()}] Menjalankan cron job... Date: ${currentDate}, Time: ${currentTime} WITA`);

    // Cari jadwal untuk hari ini dan cocokkan `tanggal` (DD/MM)
    const jadwalHariIni = data.find(item => item.tanggal === currentDate);

    if (!jadwalHariIni) {
        console.log(`Tidak ada jadwal puasa untuk tanggal ${currentDate}.`);
        return res.status(200).json({
            status: 'success',
            message: `Tidak ada jadwal puasa untuk tanggal ${currentDate}.`,
            waktu_sekarang: currentTime,
            zona: 'WITA'
        });
    }
    const userId = process.env.WA_USER_ID;
    const to = process.env.WA_TO_NUMBER;
    const apiUrl = process.env.WA_API_URL;

    // Cek apakah waktu saat ini sama dengan waktu Imsak
    if (currentTime === jadwalHariIni.imsak) {
        console.log(`Waktu Imsak tiba! Mengirim notifikasi WhatsApp...`);

        const message = `🔔 *PENGINGAT IMSAK*\n\nSudah masuk waktu Imsak (Imsak: ${jadwalHariIni.imsak} WITA) untuk wilayah Kab. Bulukumba dan sekitarnya.\n\n_Selamat menunaikan ibadah puasa hari ini (Hari ke-${jadwalHariIni.hari})._`;

        try {
            const response = await axios.get(apiUrl, {
                params: { userId, to, message }
            });
            console.log('Berhasil mengirim notifikasi imsak:', response.data);
            return res.status(200).json({
                status: 'success',
                message: 'Notifikasi imsak berhasil dikirim!',
                data: response.data
            });
        } catch (error) {
            console.error('Gagal mengirim notifikasi:', error.message);
            return res.status(500).json({
                status: 'error',
                message: 'Gagal mengirim notifikasi WhatsApp',
                error: error.message
            });
        }
    }
    // Cek apakah waktu saat ini sama dengan waktu Magrib
    else if (currentTime === jadwalHariIni.magrib) {
        console.log(`Waktu Magrib tiba! Mengirim notifikasi WhatsApp...`);

        const message = `🤲 *SELAMAT BERBUKA PUASA*\n\nSudah masuk waktu berbuka puasa (Magrib: ${jadwalHariIni.magrib} WITA) untuk wilayah Kab. Bulukumba dan sekitarnya.\n\n_Semoga amal ibadah puasa kita hari ini (Hari ke-${jadwalHariIni.hari}) diterima oleh Allah SWT. Amin._`;

        try {
            const response = await axios.get(apiUrl, {
                params: { userId, to, message }
            });
            console.log('Berhasil mengirim notifikasi magrib:', response.data);
            return res.status(200).json({
                status: 'success',
                message: 'Notifikasi buka puasa berhasil dikirim!',
                data: response.data
            });
        } catch (error) {
            console.error('Gagal mengirim notifikasi:', error.message);
            return res.status(500).json({
                status: 'error',
                message: 'Gagal mengirim notifikasi WhatsApp',
                error: error.message
            });
        }
    }
    // Belum waktunya Imsak atau Magrib
    else {
        console.log(`Bukan waktu Imsak atau Magrib. (Imsak: ${jadwalHariIni.imsak} WITA, Magrib: ${jadwalHariIni.magrib} WITA)`);
        return res.status(200).json({
            status: 'success',
            message: `Cron job berjalan. Saat ini jam ${currentTime} WITA, tanggal ${currentDate}. Puasa hari ke-${jadwalHariIni.hari}. Belum waktunya Imsak (${jadwalHariIni.imsak}) atau Magrib (${jadwalHariIni.magrib}).`,
            waktu_sekarang: currentTime,
            tanggal: currentDate,
            puasa_hari_ke: jadwalHariIni.hari
        });
    }
};
