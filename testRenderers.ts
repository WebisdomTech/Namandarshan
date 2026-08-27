import { renderBlogDetail } from './ssr/renderers/blogDetail.js';
import { renderDarshanDetail } from './ssr/renderers/darshanDetail.js';
import { renderPujaDetail } from './ssr/renderers/pujaDetail.js';

async function runTests() {
  console.log("--- Testing renderBlogDetail ---");
  const validBlog = await renderBlogDetail('/blog/shirdi-yatra', '', 'https://namandarshan.com/blog/shirdi-yatra');
  console.log("Valid blog (/blog/shirdi-yatra):", validBlog ? (validBlog.status ? `Status: ${validBlog.status}` : "RenderResult (HTML)") : "null");

  const invalidBlog = await renderBlogDetail('/blog/does-not-exist', '', 'https://namandarshan.com/blog/does-not-exist');
  console.log("Invalid blog (/blog/does-not-exist):", invalidBlog ? (invalidBlog.status ? `Status: ${invalidBlog.status}` : "RenderResult (HTML)") : "null");

  console.log("--- Testing renderDarshanDetail ---");
  const validDarshan = await renderDarshanDetail('/darshan/shri-kashi-vishwanath-temple-varanasi', '', 'https://namandarshan.com/darshan/shri-kashi-vishwanath-temple-varanasi');
  console.log("Valid darshan:", validDarshan ? (validDarshan.status ? `Status: ${validDarshan.status}` : "RenderResult (HTML)") : "null");

  const invalidDarshan = await renderDarshanDetail('/darshan/does-not-exist', '', 'https://namandarshan.com/darshan/does-not-exist');
  console.log("Invalid darshan:", invalidDarshan ? (invalidDarshan.status ? `Status: ${invalidDarshan.status}` : "RenderResult (HTML)") : "null");

  console.log("--- Testing renderPujaDetail ---");
  const validPuja = await renderPujaDetail('/puja/shiv-rudrabhishek', '', 'https://namandarshan.com/puja/shiv-rudrabhishek');
  console.log("Valid puja:", validPuja ? (validPuja.status ? `Status: ${validPuja.status}` : "RenderResult (HTML)") : "null");

  const invalidPuja = await renderPujaDetail('/puja/does-not-exist', '', 'https://namandarshan.com/puja/does-not-exist');
  console.log("Invalid puja:", invalidPuja ? (invalidPuja.status ? `Status: ${invalidPuja.status}` : "RenderResult (HTML)") : "null");
}

runTests().catch(console.error);
