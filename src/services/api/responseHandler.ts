// Handle different API response formats
export function handleApiResponse(response: any) {
  console.log('Handling API response:', response);
  
  // Handle login API format: { success: false, message: "success", data: {...} }
  if (response?.success === false && response?.message === "success") {
    return {
      success: true,
      data: response.data,
      message: response.message,
    };
  }
  
  // Handle products API format: { code: "000", message: "success", data: {...} }
  if (response?.code === "000" && response?.message === "success") {
    return {
      success: true,
      data: response.data,
      message: response.message,
    };
  }
  
  // Handle standard success response
  if (response?.success === true) {
    return {
      success: true,
      data: response.data || response,
      message: response.message,
    };
  }
  
  // Default case
  return {
    success: false,
    data: response.data || response,
    message: response.message || 'Unknown error',
  };
}
