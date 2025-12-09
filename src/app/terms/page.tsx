// src/app/terms/page.tsx
'use client'

import Link from 'next/link'

export default function TermsPage() {
  const updated = new Date().toLocaleDateString('he-IL')

  return (
    <main
      dir="rtl"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #2b071a 0%, #3c0d26 50%, #200512 100%)',
        color: '#fff',
        padding: '40px 16px',
        display: 'flex',
        justifyContent: 'center'
      }}
    >
      <div
        className="card"
        style={{
          background: 'radial-gradient(circle at top left, rgba(255,255,255,0.08), rgba(0,0,0,0.4))',
          boxShadow: '0 6px 20px rgba(0,0,0,0.6)',
          borderRadius: 20,
          border: '1px solid rgba(255,255,255,0.15)',
          maxWidth: 900,
          width: '100%',
          padding: '32px 28px',
          lineHeight: 1.75,
          fontSize: 16
        }}
      >
        <header style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#ffd86b', marginBottom: 8 }}>תנאי שימוש באתר נתיבות ישראל</h1>
          <p style={{ color: '#e2e2e2' }}>השימוש באתר מהווה הסכמה מלאה ובלתי מסויגת לתנאים שלהלן. עודכן לאחרונה: {updated}</p>
          <p style={{ fontSize: 13, color: '#bdbdbd' }}>אין באמור משום ייעוץ משפטי. מומלץ לקבל ייעוץ פרטני לעמידה מלאה בדין.</p>
        </header>

        {/* 1 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>1. זהות המפעיל ומטרת האתר</h2>
          <p>
            האתר מופעל על ידי הנהלת בית הכנסת <b>נתיבות ישראל – בית שמש</b> (“המפעיל”). מטרת האתר היא מסירת מידע קהילתי: זמני תפילות, הודעות, אירועים וערוצי תרומה.
          </p>
        </section>

        {/* 2 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>2. קבלת התנאים ושינויים</h2>
          <p>הגלישה והשימוש באתר כפופים לתנאים אלו ולמדיניות הפרטיות. המפעיל רשאי לעדכן את התנאים מעת לעת. המשך שימוש לאחר עדכון מהווה הסכמה לנוסח המעודכן.</p>
        </section>

        {/* 3 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>3. שימוש מותר באתר</h2>
          <ul>
            <li>שימוש אישי, הוגן וסביר בלבד; אין להשתמש באתר למטרות מסחריות ללא רשות.</li>
            <li>אסור להעתיק, לשכפל, להפיץ, לשנות, לתרגם או ליצור יצירות נגזרות ללא הרשאה בכתב.</li>
            <li>אסור לבצע הנדסה לאחור, פגיעה באבטחה, כריית נתונים אוטומטית או עומסים חריגים.</li>
            <li>חל איסור פרסום תכנים פוגעניים, בלתי חוקיים, מסיתים, מפרים או מפרי פרטיות.</li>
          </ul>
        </section>

        {/* 4 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>4. מידע ותוכן באתר</h2>
          <p>המידע מוצג לנוחות בלבד ועלול לכלול טעויות או אי־דיוקים. זמני תפילות, הודעות וקישורים עשויים להשתנות. המפעיל אינו מתחייב לזמינות האתר או לעדכניות/דיוק מלאים.</p>
        </section>

        {/* 5 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>5. תרומות ותשלומים</h2>
          <p>תרומות מתקבלות לרוב באמצעות שירותים/מערכות צד שלישי. המפעיל אינו אחראי לפעולתן, לאבטחתן ולמדיניותן. כל התקשרות כספית היא בין התורם לספק החיצוני בכפוף לתנאיו, לרבות ביטולים/החזרים.</p>
        </section>

        {/* 6 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>6. קניין רוחני ולוגואים</h2>
          <p>מלוא הזכויות באתר ובתוכנו (לרבות טקסטים, עיצוב, קוד, גרפיקה, צילומים, לוגואים) שמורות למפעיל או לצדדים שלישיים. אין לעשות שימוש המסכל או הפוגע בזכויות אלה.</p>
          <p>
            אם לדעתך תוכן כלשהו מפר זכות, ניתן לפנות למפעיל להסרה/טיפול: <a href="mailto:a580796092@gmail.com">a580796092@gmail.com</a>.
          </p>
        </section>

        {/* 7 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>7. אלפון הקהילה ותכנים מטעם משתמשים</h2>
          <ul>
            <li>האלפון מציג פרטי קשר בסיסיים של חברי קהילה כפי שנמסרו/אושרו לתצוגה על־ידם או על־ידי מורשים מטעמם. ניתן לבקש עדכון/הסרה בכל עת.</li>
            <li>האחריות לנכונות המידע שנמסר על־ידי המשתמשים חלה על מוסרי המידע. המפעיל רשאי לערוך, לסנן או להסיר תכנים לפי שיקול דעתו.</li>
            <li>חל איסור לעשות שימוש פרסומי/מסחרי במידע האלפון או להעתיקו למאגרים אחרים ללא רשות מפורשת בכתב מהמפעיל ומהנוגעים בדבר.</li>
          </ul>
        </section>

        {/* 8 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>8. פרטיות, Cookies וכלי נגישות</h2>
          <ul>
            <li>האתר עשוי לאסוף מידע טכני לצורך תפעול, אבטחה ושיפור חוויית שימוש (למשל כתובת IP, דפדפן, עוגיות/LocalStorage).</li>
            <li>שימוש בקובצי Cookie/כלי אנליטיקה כפוף להגדרות הדפדפן/המשתמש. ניתן לחסום או למחוק Cookies בהגדרות הדפדפן.</li>
            <li>רכיבי נגישות של צד שלישי EqualWeb מסופקים על־ידי הספקים בהתאם לתנאיהם ומדיניות הפרטיות שלהם. המפעיל אינו אחראי לפעולתם.</li>
            <li>
              בקשות עיון/מחיקה/תיקון בפרטים אישיים המופיעים באתר ניתן לשלוח לכתובת:
              <br />
              <a href="mailto:a580796092@gmail.com">a580796092@gmail.com</a>.
            </li>
          </ul>
        </section>

        {/* 9 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>9. קישורים ושירותי צד שלישי</h2>
          <p>האתר עשוי להכיל קישורים לשירותים/אתרים חיצוניים. המפעיל אינו אחראי לתוכנם, למדיניותם או לפעילותם של צדדים שלישיים.</p>
        </section>

        {/* 10 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>10. הגבלת אחריות ושיפוי</h2>
          <p>
            האתר מסופק “As Is”. המפעיל לא יישא באחריות לכל נזק, ישיר או עקיף, תוצאתי, מיוחד או עונשי, הנובע מן השימוש באתר או מאי־זמינותו. המשתמש מסכים לשפות את המפעיל על כל נזק או הוצאה עקב הפרת
            תנאים אלה מצידו.
          </p>
        </section>

        {/* 11 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>11. אבטחת מידע</h2>
          <p>המפעיל נוקט באמצעי אבטחה סבירים בהתאם לסטנדרט מקובל. עם זאת, אין הבטחה להגנה מוחלטת מפני חדירות או כשלים, והמשתמש מוותר על כל טענה עקב מקרים שאינם בשליטת המפעיל.</p>
        </section>

        {/* 12 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>12. קטינים</h2>
          <p>השימוש באתר מיועד לבגירים. אם נודע על איסוף נתונים מקטין — ניתן לפנות להסרה וטיפול.</p>
        </section>

        {/* 13 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>13. היוועלות לנגישות</h2>
          <p>
            המפעיל פועל לשיפור הנגישות באתר בהתאם לחוק שוויון זכויות לאנשים עם מוגבלות והתקנות. קשיי נגישות ניתן לדווח ל־ <a href="mailto:a580796092@gmail.com">a580796092@gmail.com</a>.
          </p>
        </section>

        {/* 14 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>14. דין ושיפוט</h2>
          <p>על תנאים אלה יחולו דיני מדינת ישראל. סמכות השיפוט הבלעדית — בתי המשפט בירושלים.</p>
        </section>

        {/* 15 */}
        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 14 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>15. שונות</h2>
          <ul>
            <li>אי־אכיפת הוראה לא תיחשב ויתור. אם הוראה תיקבע כבלתי אכיפה — שאר ההוראות יישארו בתוקף.</li>
            <li>תנאים אלה מהווים את ההסכם השלם בין המפעיל למשתמש לגבי שימוש באתר.</li>
          </ul>
        </section>

        <footer
          style={{
            marginTop: 28,
            paddingTop: 16,
            borderTop: '1px solid rgba(255,215,100,0.3)',
            textAlign: 'center',
            color: '#aaa'
          }}
        >
          <p style={{ marginBottom: 6 }}>
            לפניות בנושא <b>נגישות, פרטיות ותנאי שימוש</b> ניתן לפנות אלינו בכתובת{' '}
            <a href="mailto:a580796092@gmail.com" style={{ color: '#ffd86b', textDecoration: 'none', fontWeight: 600 }}>
              a580796092@gmail.com
            </a>
          </p>
          <Link href="/" style={{ color: '#ffd86b', textDecoration: 'none' }}>
            חזרה לדף הבית
          </Link>
        </footer>
      </div>
    </main>
  )
}
