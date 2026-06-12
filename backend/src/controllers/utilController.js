const axios = require('axios');

exports.enrichLead = async (req, res, next) => {
  try {
    console.log('Fetching lead enrichment data from randomuser.me...');
    
    const response = await axios.get('https://randomuser.me/api/', {
      timeout: 5000 // 5 seconds timeout
    });

    if (!response.data || !response.data.results || response.data.results.length === 0) {
      return res.status(502).json({
        success: false,
        message: 'Invalid response from external user enrichment service'
      });
    }

    const userData = response.data.results[0];
    
    // Capitalize helper
    const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

    const firstName = capitalize(userData.name.first);
    const lastName = capitalize(userData.name.last);
    const fullName = `${firstName} ${lastName}`;
    const email = userData.email;
    const phone = userData.phone;
    const city = capitalize(userData.location.city);
    const country = capitalize(userData.location.country);
    
    // Generate a mock company name for the lead
    const companySuffixes = ['Ltd', 'Inc', 'Group', 'Enterprises', 'Solutions', 'Co'];
    const randomSuffix = companySuffixes[Math.floor(Math.random() * companySuffixes.length)];
    const mockCompany = `${lastName} ${randomSuffix}`;

    res.status(200).json({
      success: true,
      data: {
        name: fullName,
        email: email,
        phone: phone,
        source: 'Website',
        notes: `Enriched via RandomUser API.\nCompany: ${mockCompany}\nLocation: ${city}, ${country}`
      }
    });
  } catch (err) {
    console.error('Error fetching data from randomuser.me:', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch lead enrichment data from external API'
    });
  }
};
