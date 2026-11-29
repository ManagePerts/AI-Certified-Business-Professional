/**
 * Creates the "student device specs" Google Form for the AI and Automation course.
 *
 * How to use (full Arabic steps in class01_device_form.md):
 *   1. Open https://script.google.com and click "New project".
 *   2. Delete everything in the editor, paste this whole file, click Save.
 *   3. Choose the function "createDeviceForm" at the top and click Run.
 *   4. Allow the permissions Google asks for (it is your own script).
 *   5. Open "Execution log": it prints the link to share and the link to edit.
 *
 * The answers go to a new Google Sheet in your Drive, one row per student.
 */
function createDeviceForm() {
  var form = FormApp.create('مواصفات جهازك - دورة الذكاء الاصطناعي والأتمتة');
  form.setDescription(
    'دقيقتين بس. بنحتاج مواصفات اللابتوب اللي رح تجيبه للدورة عشان نختار موديل ذكاء اصطناعي ' +
    'يشتغل على جهازك بالجلسة 3. الطريقة الأسهل: اعمل الخطوات المكتوبة تحت كل سؤال، ' +
    'وانسخ الكلام زي ما هو. إجاباتك بتضل عند المدرب وما بتنشر.'
  );
  form.setCollectEmail(false);
  form.setAllowResponseEdits(true);
  form.setConfirmationMessage('شكراً! وصلت مواصفات جهازك. نشوفك بالجلسة الجاية.');

  // 1. Name
  form.addTextItem()
    .setTitle('الاسم الكامل')
    .setRequired(true);

  // 2. Operating system
  form.addMultipleChoiceItem()
    .setTitle('نظام التشغيل')
    .setHelpText('Windows: إذا الشاشة فيها زر Start. Mac: إذا في تفاحة فوق على اليسار.')
    .setChoiceValues(['Windows', 'macOS (Mac)', 'Linux'])
    .setRequired(true);

  // 3. OS version
  form.addTextItem()
    .setTitle('اسم النظام ونسخته')
    .setHelpText(
      'Windows: اضغط Win + R واكتب dxdiag واضغط Enter، وبتبويب System انسخ سطر "Operating System". ' +
      'Mac: قائمة التفاحة ← About This Mac، وانسخ سطر macOS. ' +
      'Linux: بالـ Terminal اكتب: cat /etc/os-release وانسخ PRETTY_NAME. ' +
      'مثال: Windows 11 Home 64-bit، أو macOS Sonoma 14.5'
    )
    .setRequired(true);

  // 4. CPU
  form.addTextItem()
    .setTitle('المعالج (CPU)')
    .setHelpText(
      'Windows: بنفس شاشة dxdiag، تبويب System، انسخ سطر "Processor". ' +
      'Mac: About This Mac، انسخ سطر Chip (مثل Apple M2) أو Processor (لأجهزة Intel). ' +
      'Linux: بالـ Terminal اكتب: lscpu | grep "Model name". ' +
      'مثال: Intel Core i5-1135G7 أو AMD Ryzen 5 5600H أو Apple M1'
    )
    .setRequired(true);

  // 5. RAM
  form.addMultipleChoiceItem()
    .setTitle('الذاكرة (RAM)')
    .setHelpText(
      'Windows: بـ dxdiag، تبويب System، سطر "Memory" مكتوب بالـ MB. قسّمه على 1024 وقرّب: ' +
      '8192MB = 8 GB، و 16384MB = 16 GB. ' +
      'Mac: About This Mac، سطر Memory. ' +
      'Linux: بالـ Terminal اكتب: free -h وشوف رقم total بسطر Mem.'
    )
    .setChoiceValues(['4 GB أو أقل', '8 GB', '12 GB', '16 GB', '24 GB', '32 GB أو أكثر', 'مش عارف'])
    .setRequired(true);

  // 6. GPU type
  form.addMultipleChoiceItem()
    .setTitle('نوع كرت الشاشة (GPU)')
    .setHelpText(
      'Windows: بـ dxdiag افتح تبويب Display 1، وإذا في تبويب Display 2 أو Render افتحه كمان، وشوف سطر "Name". ' +
      'إذا شفت NVIDIA أو AMD Radeon بأي تبويب فعندك كرت منفصل. ' +
      'Mac: أجهزة M1 وما بعدها اختار Apple Silicon. ' +
      'Linux: بالـ Terminal اكتب: lspci | grep -i -E "vga|3d"'
    )
    .setChoiceValues([
      'NVIDIA (GeForce أو RTX)',
      'AMD Radeon (كرت منفصل)',
      'بس كرت مدمج (Intel أو AMD مدمج)',
      'Apple Silicon (Mac M1 أو أحدث)',
      'مش عارف'
    ])
    .setRequired(true);

  // 7. GPU name
  form.addTextItem()
    .setTitle('اسم كرت الشاشة')
    .setHelpText(
      'انسخ سطر "Name" من dxdiag. إذا في أكثر من كرت، اكتب الاثنين. ' +
      'مثال: NVIDIA GeForce RTX 3050 Laptop GPU و Intel Iris Xe Graphics'
    )
    .setRequired(true);

  // 8. VRAM (optional)
  form.addTextItem()
    .setTitle('ذاكرة كرت الشاشة (VRAM) - اختياري')
    .setHelpText(
      'Windows: بنفس تبويب dxdiag، سطر "Display Memory (VRAM)". ' +
      'Linux مع NVIDIA: اكتب nvidia-smi. أصحاب الماك يتركوها فاضية. مثال: 4096 MB'
    )
    .setRequired(false);

  // Answers go to a new Google Sheet in your Drive.
  var sheet = SpreadsheetApp.create('مواصفات أجهزة الطلاب - الردود');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  // New Google Forms can start unpublished; publish it so students can answer.
  try {
    if (typeof form.setPublished === 'function') form.setPublished(true);
  } catch (e) {
    Logger.log('Could not publish automatically. Open the edit link and click Publish.');
  }

  Logger.log('Link for students (put this in the QR code): ' + form.getPublishedUrl());
  Logger.log('Link to edit the form: ' + form.getEditUrl());
  Logger.log('Answers sheet: ' + sheet.getUrl());
}
