// Middleware disabled - using client-side auth checks
export const config = {
  matcher: [],
}

// export default auth((req) => {
//   const isLoggedIn = !!req.auth
//   const { pathname } = req.nextUrl

//   // Public routes
//   const publicRoutes = ["/login", "/register", "/"]
//   const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route))

//   if (!isLoggedIn && !isPublicRoute) {
//     return Response.redirect(new URL("/login", req.url))
//   }

//   // Role-based redirects
//   if (isLoggedIn && req.auth?.user) {
//     const role = req.auth.user.role as string

//     if (pathname.startsWith("/super-admin") && role !== "super_admin") {
//       return Response.redirect(new URL("/login", req.url))
//     }
//     if (pathname.startsWith("/school-admin") && role !== "school_admin") {
//       return Response.redirect(new URL("/login", req.url))
//     }
//     if (pathname.startsWith("/teacher") && role !== "teacher") {
//       return Response.redirect(new URL("/login", req.url))
//     }
//   }
// })
