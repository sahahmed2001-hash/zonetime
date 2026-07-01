const footerLinks = {
  Product: ["Globe Map", "Time Converter", "World Clock", "Meeting Planner"],
  Resources: ["API", "Blog", "Documentation", "Support"],
  Company: ["About", "Careers", "Contact", "Press"],
  Legal: ["Privacy Policy", "Terms of Service", "Cookie Policy"],
};

export default function Footer() {
  return (
    <footer className="bg-canvas border-t border-hairline py-16">
      <div className="container-page">
        {/* Brand */}
        <div className="mb-10">
          <div className="text-lg font-semibold text-ink">🌐 TimeZoneSwitch</div>
          <p className="text-sm text-mute">The world's time, beautifully organized.</p>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {Object.entries(footerLinks).map(([label, links]) => (
            <div key={label}>
              <h3 className="text-xs font-mono uppercase tracking-widest text-mute mb-4 font-medium">
                {label}
              </h3>
              <ul>
                {links.map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="block py-1.5 text-sm text-body hover:text-ink transition-colors duration-200"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-hairline pt-6 mt-10 flex flex-col sm:flex-row justify-between items-center gap-2 text-sm text-mute">
          <span>© 2026 TimeZoneSwitch. All rights reserved.</span>
          <a
            href="#"
            className="text-link hover:text-link-deep transition-colors duration-200"
          >
            timezoneswitch.com
          </a>
        </div>
      </div>
    </footer>
  );
}
