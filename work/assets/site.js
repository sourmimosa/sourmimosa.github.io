// The existing site preferences control optional analytics.
window.siteMetrics?.view(location.pathname,document.title,document.body.dataset.group)
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href]')
 if(!link)return
 if(link.protocol==='mailto:')window.siteMetrics?.event('email_click','Work with Genta')
 else if(link.hostname==='www.instagram.com')window.siteMetrics?.event('instagram_click','Work with Genta')
})
