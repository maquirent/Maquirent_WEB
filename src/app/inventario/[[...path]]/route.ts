function redirectToHome() {
  return Response.redirect("https://maquirent.com.gt/", 308);
}

export const GET = redirectToHome;
export const HEAD = redirectToHome;
