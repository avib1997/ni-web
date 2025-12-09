'use client'

import Link from 'next/link'

export default function PrivacyPolicyPage() {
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
          padding: '32px 28px',
          lineHeight: 1.7,
          fontSize: 16
        }}
      >
        <header style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: '#ffd86b',
              marginBottom: 8
            }}
          >
            מדיניות פרטיות באתר נתיבות ישראל
          </h1>
          <p style={{ color: '#e2e2e2' }}>מדיניות זו נועדה להבהיר כיצד אנו אוספים, שומרים, משתמשים ומגנים על המידע שלך.</p>
          <p style={{ fontSize: 14, color: '#a5a5a5' }}>עודכן לאחרונה: {updated}</p>
        </header>

        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 16 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>1. סוגי המידע שנאסף</h2>
          <ul>
            <li>מידע טכני — כתובת IP, סוג דפדפן, מערכת הפעלה, וזמן ביקור באתר.</li>
            <li>מידע שנמסר מרצון — שמות, טלפונים, כתובות דוא״ל או פרטים שנמסרו בטפסי יצירת קשר או תרומות.</li>
            <li>מידע סטטיסטי — ניתוח אנונימי של שימוש באתר לצורך שיפור השירות.</li>
          </ul>
        </section>

        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 16 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>2. מטרות השימוש במידע</h2>
          <p>המידע משמש אך ורק לצורך תפעול תקין של האתר, מתן מענה לפניות הציבור, ניהול מערכת התרומות, שמירת קשר עם חברי הקהילה, ושיפור חוויית המשתמש.</p>
        </section>

        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 16 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>3. שיתוף מידע עם צדדים שלישיים</h2>
          <p>אנו איננו מעבירים מידע אישי לצדדים שלישיים אלא אם כן:</p>
          <ul>
            <li>הדבר נדרש לצורך עמידה בדרישות החוק או צו שיפוטי.</li>
            <li>הדבר נחוץ להפעלת האתר באמצעות ספקים (כגון שירות אחסון, תחזוקה או תרומות מקוונות), והם מחויבים בחובת סודיות.</li>
            <li>התקבלה הסכמת המשתמש המפורשת.</li>
          </ul>
        </section>

        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 16 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>4. אבטחת מידע</h2>
          <p>אנו נוקטים באמצעי הגנה נאותים למניעת גישה בלתי מורשית, שימוש לרעה, אובדן או שינוי של מידע אישי. עם זאת, איננו יכולים להבטיח חסינות מוחלטת מפני חדירה למערכות המחשב.</p>
        </section>

        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 16 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>5. שמירת מידע וזכויות המשתמש</h2>
          <p>המשתמש זכאי לעיין במידע אודותיו, לדרוש את תיקונו או מחיקתו בהתאם לחוק הגנת הפרטיות, התשמ״א-1981. בקשות יש לשלוח לכתובת הדוא״ל של האתר.</p>
        </section>

        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 16 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>6. עוגיות (Cookies)</h2>
          <p>האתר עשוי להשתמש בקובצי “עוגיות” לשם תפעול, ניתוח ושיפור חוויית המשתמש. ניתן להגדיר את הדפדפן כך שיחסום עוגיות, אך ייתכן שחלק מהשירותים לא יפעלו באופן מלא.</p>
        </section>

        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 16 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>7. קישורים לאתרים חיצוניים</h2>
          <p>האתר עשוי להכיל קישורים לאתרים אחרים (כגון מערכות תרומה). אנו איננו אחראים למדיניות הפרטיות או לתוכן של אתרים אלה, וממליצים לעיין בתנאי השימוש שלהם.</p>
        </section>

        <section style={{ borderTop: '1px solid rgba(255,215,100,0.3)', paddingTop: 16 }}>
          <h2 style={{ color: '#ffd86b', fontSize: 20 }}>8. שינויים במדיניות זו</h2>
          <p>ייתכן כי מעת לעת נעדכן מדיניות זו בהתאם להוראות הדין או לשינויים טכנולוגיים. הגרסה המעודכנת תפורסם באתר ותישא את תאריך העדכון.</p>
        </section>

        <footer
          style={{
            marginTop: 32,
            paddingTop: 16,
            borderTop: '1px solid rgba(255,215,100,0.3)',
            textAlign: 'center',
            color: '#aaa'
          }}
        >
          <p style={{ marginBottom: 6 }}>
            לפניות בנושא <b>פרטיות, נגישות ותנאי שימוש</b> ניתן לפנות לכתובת{' '}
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
